// 生成示例音频：两段 30 秒不同频率的 sine wave + 混音。
// 用 ffmpeg，不需要任何真实录音。
// 产物：public/audio/{a,b}.wav + public/mixed.wav
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

async function ensure(p) {
  await fs.mkdir(p, { recursive: true });
}

function run(args) {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", ["-y", ...args]);
    let err = "";
    p.stderr.on("data", (b) => (err += b.toString()));
    p.on("close", (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}: ${err}`))));
  });
}

const audioDir = path.join(ROOT, "public", "audio");
const waveDir = path.join(ROOT, "public", "waveforms");
await ensure(audioDir);
await ensure(waveDir);

await run(["-f", "lavfi", "-i", "sine=frequency=300:duration=30", "-c:a", "pcm_s16le", "-ar", "48000", path.join(audioDir, "a.wav")]);
await run(["-f", "lavfi", "-i", "sine=frequency=440:duration=30", "-c:a", "pcm_s16le", "-ar", "48000", path.join(audioDir, "b.wav")]);
await run([
  "-i", path.join(audioDir, "a.wav"),
  "-i", path.join(audioDir, "b.wav"),
  "-filter_complex", "amix=inputs=2:normalize=0",
  "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le",
  path.join(ROOT, "public", "mixed.wav"),
]);
console.log("✓ 生成 public/audio/{a,b}.wav + public/mixed.wav");
console.log("→ 下一步: npm run demo:waveform");
