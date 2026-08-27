// Premix 分轨音频到主轨，同时预计算说话人波形振幅（帧级 JSON）。
// 用法：node scripts/premix.mjs <episode.json> [--out public/mixed.wav]
//
// 依赖：ffmpeg 必须可用；node 18+。
// 输出：
//   public/mixed.wav                       混好的主音轨
//   public/waveforms/<speakerId>.json      { fps, samplesPerFrame, peaks: number[] }

import { promises as fs } from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

async function readJson(p) {
  return JSON.parse(await fs.readFile(p, "utf8"));
}

async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true });
}

function ffprobeDuration(file) {
  return new Promise((resolve, reject) => {
    const args = ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", file];
    const p = spawn("ffprobe", args);
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d.toString()));
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", (code) => {
      if (code === 0) {
        const v = parseFloat(out.trim());
        resolve(Number.isFinite(v) ? v : 0);
      } else reject(new Error(`ffprobe failed: ${err}`));
    });
  });
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-y", ...args]);
    let err = "";
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}: ${err}`))));
  });
}

// 极简 WAV reader：只支持 16-bit PCM mono，读取所有采样到 Float32 (-1..1)
async function readWavSamples(file) {
  const buf = await fs.readFile(file);
  if (buf.toString("ascii", 0, 4) !== "RIFF") throw new Error("not RIFF");
  if (buf.toString("ascii", 8, 12) !== "WAVE") throw new Error("not WAVE");
  let offset = 12;
  let fmt = null;
  let dataOffset = -1;
  let dataSize = 0;
  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === "fmt ") {
      fmt = {
        audioFormat: buf.readUInt16LE(offset + 8),
        numChannels: buf.readUInt16LE(offset + 10),
        sampleRate: buf.readUInt32LE(offset + 12),
      };
    } else if (id === "data") {
      dataOffset = offset + 8;
      dataSize = size;
      break;
    }
    offset += 8 + size + (size % 2);
  }
  if (!fmt) throw new Error("fmt chunk not found");
  if (dataOffset < 0) throw new Error("data chunk not found");
  if (fmt.audioFormat !== 1) throw new Error("only PCM 16-bit supported");
  const samples16 = new Int16Array(buf.buffer, buf.byteOffset + dataOffset, dataSize / 2);
  const channels = fmt.numChannels;
  const len = Math.floor(samples16.length / channels);
  const mono = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    let s = 0;
    for (let c = 0; c < channels; c++) s += samples16[i * channels + c];
    mono[i] = (s / channels) / 32768;
  }
  return { sampleRate: fmt.sampleRate, samples: mono };
}

function dbToGain(db) {
  if (typeof db !== "number" || !Number.isFinite(db)) return 1;
  return Math.pow(10, db / 20);
}

async function decodeToWav(srcFile, tmpFile) {
  await runFfmpeg(["-i", srcFile, "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", tmpFile]);
}

function peaksFromSamples(samples, sampleRate, fps) {
  const samplesPerFrame = Math.floor(sampleRate / fps);
  const frames = Math.ceil(samples.length / samplesPerFrame);
  const peaks = new Array(frames).fill(0);
  for (let f = 0; f < frames; f++) {
    const start = f * samplesPerFrame;
    const end = Math.min(samples.length, start + samplesPerFrame);
    let max = 0;
    for (let i = start; i < end; i++) {
      const a = Math.abs(samples[i]);
      if (a > max) max = a;
    }
    peaks[f] = +max.toFixed(4);
  }
  return peaks;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("usage: node scripts/premix.mjs <episode.json> [--out public/mixed.wav]");
    process.exit(1);
  }
  const episodePath = path.resolve(args[0]);
  const outIdx = args.indexOf("--out");
  const outWav = outIdx >= 0 ? path.resolve(args[outIdx + 1]) : path.join(ROOT, "public", "mixed.wav");

  const ep = await readJson(episodePath);
  const fps = ep?.meta?.fps ?? 30;
  const sampleRate = 48000;

  const tmpDir = path.join(ROOT, ".cache", "premix");
  await ensureDir(tmpDir);
  const waveDir = path.join(ROOT, "public", "waveforms");
  await ensureDir(waveDir);
  await ensureDir(path.dirname(outWav));

  // 1) decode + gain each track -> raw 48k mono wav
  const decoded = [];
  for (const t of ep.tracks ?? []) {
    const inFile = path.resolve(path.dirname(episodePath), t.file);
    const tmp = path.join(tmpDir, `${t.speakerId}.wav`);
    await decodeToWav(inFile, tmp);
    const wav = await readWavSamples(tmp);
    const gain = dbToGain(t.gainDb);
    if (gain !== 1) {
      for (let i = 0; i < wav.samples.length; i++) wav.samples[i] *= gain;
    }
    decoded.push({ speakerId: t.speakerId, ...wav });
  }

  // 2) compute peaks per speaker
  for (const d of decoded) {
    const peaks = peaksFromSamples(d.samples, d.sampleRate, fps);
    const out = { fps, samplesPerFrame: Math.floor(d.sampleRate / fps), peaks };
    await fs.writeFile(path.join(waveDir, `${d.speakerId}.json`), JSON.stringify(out));
    console.log(`waveform ${d.speakerId}: ${peaks.length} frames`);
  }

  // 3) mix to single wav via ffmpeg amix
  const inputs = [];
  for (const t of ep.tracks ?? []) {
    const inFile = path.resolve(path.dirname(episodePath), t.file);
    inputs.push("-i", inFile);
  }
  const filters = [];
  for (let i = 0; i < (ep.tracks ?? []).length; i++) {
    const g = dbToGain(ep.tracks[i].gainDb);
    filters.push(`[${i}:a]volume=${g}[a${i}]`);
  }
  const mixInputs = (ep.tracks ?? []).map((_, i) => `[a${i}]`).join("");
  filters.push(`${mixInputs}amix=inputs=${ep.tracks.length}:normalize=0[mixed]`);
  const filterStr = filters.join(";");
  const mixArgs = [...inputs, "-filter_complex", filterStr, "-map", "[mixed]", "-ac", "1", "-ar", String(sampleRate), "-c:a", "pcm_s16le", outWav];
  await runFfmpeg(mixArgs);
  console.log(`mixed: ${outWav}`);

  // 4) emit metadata next to mixed.wav
  const duration = await ffprobeDuration(outWav);
  const meta = {
    durationSec: duration,
    fps,
    sampleRate,
    speakers: (ep.speakers ?? []).map((s) => ({ id: s.id, name: s.name, color: s.color })),
    cues: ep.cues ?? [],
  };
  await fs.writeFile(path.join(path.dirname(outWav), "mixed.meta.json"), JSON.stringify(meta, null, 2));
  console.log("done");
}

main().catch((e) => { console.error(e); process.exit(1); });
