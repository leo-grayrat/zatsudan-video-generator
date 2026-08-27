// 端到端冒烟测试：起 render-server，POST 渲染任务，轮询，验证 mp4 文件。
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PORT = 5181;

const server = spawn("node", [path.join(ROOT, "server", "render-server.mjs")], {
  env: { ...process.env, RENDER_PORT: String(PORT) },
  stdio: ["ignore", "pipe", "pipe"],
});
server.stdout.on("data", (b) => process.stdout.write(`[server] ${b}`));
server.stderr.on("data", (b) => process.stderr.write(`[server!] ${b}`));

// 等 server ready
await new Promise((resolve) => {
  server.stdout.on("data", (b) => {
    if (b.toString().includes("listening")) resolve();
  });
});
console.log("[test] server ready");

const config = JSON.parse(await fs.readFile(path.join(ROOT, "examples", "episode.example.json"), "utf8"));
const r = await fetch(`http://127.0.0.1:${PORT}/render`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ config }),
});
const { id } = await r.json();
console.log(`[test] jobId: ${id}`);

let lastProgress = 0;
while (true) {
  await new Promise((res) => setTimeout(res, 1000));
  const s = await fetch(`http://127.0.0.1:${PORT}/status/${id}`).then((x) => x.json());
  if (s.progress && s.progress !== lastProgress) {
    console.log(`[test] ${s.status} ${(s.progress * 100).toFixed(0)}%`);
    lastProgress = s.progress;
  } else if (s.status !== "running") {
    console.log(`[test] ${s.status}`, s);
  }
  if (s.status === "done") {
    const out = path.join(ROOT, "out", "render", `${id}.mp4`);
    const stat = await fs.stat(out);
    console.log(`[test] OK mp4: ${out} (${(stat.size / 1024).toFixed(0)} KB)`);
    break;
  }
  if (s.status === "failed") {
    console.error(`[test] FAILED: ${s.error}`);
    process.exit(1);
  }
}

server.kill("SIGTERM");
console.log("[test] done");
