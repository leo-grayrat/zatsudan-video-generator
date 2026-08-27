// 读 public/audio/<id>.wav（PCM 16-bit mono @ 48k），按 fps 输出峰值 JSON 到 public/waveforms/<id>.json
import { promises as fs } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.cwd());
const FPS = 30;
const SPEAKERS = ["a", "b"];

async function readWavMono16(file) {
  const buf = await fs.readFile(file);
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") {
    throw new Error(`not WAV: ${file}`);
  }
  let offset = 12;
  let sampleRate = 48000;
  let dataOffset = -1;
  let dataSize = 0;
  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === "fmt ") {
      sampleRate = buf.readUInt32LE(offset + 12);
    } else if (id === "data") {
      dataOffset = offset + 8;
      dataSize = size;
      break;
    }
    offset += 8 + size + (size % 2);
  }
  if (dataOffset < 0) throw new Error(`no data chunk: ${file}`);
  const samples16 = new Int16Array(buf.buffer, buf.byteOffset + dataOffset, dataSize / 2);
  const mono = new Float32Array(samples16.length);
  for (let i = 0; i < samples16.length; i++) mono[i] = samples16[i] / 32768;
  return { sampleRate, samples: mono };
}

function peaks(samples, sampleRate, fps) {
  const samplesPerFrame = Math.floor(sampleRate / fps);
  const frames = Math.ceil(samples.length / samplesPerFrame);
  const out = new Array(frames).fill(0);
  for (let f = 0; f < frames; f++) {
    const start = f * samplesPerFrame;
    const end = Math.min(samples.length, start + samplesPerFrame);
    let max = 0;
    for (let i = start; i < end; i++) {
      const a = Math.abs(samples[i]);
      if (a > max) max = a;
    }
    out[f] = +max.toFixed(4);
  }
  return out;
}

for (const id of SPEAKERS) {
  const wav = await readWavMono16(path.join(ROOT, "public", "audio", `${id}.wav`));
  const p = peaks(wav.samples, wav.sampleRate, FPS);
  await fs.writeFile(
    path.join(ROOT, "public", "waveforms", `${id}.json`),
    JSON.stringify({ fps: FPS, samplesPerFrame: Math.floor(wav.sampleRate / FPS), peaks: p }),
  );
  console.log(`${id}: ${p.length} frames`);
}
