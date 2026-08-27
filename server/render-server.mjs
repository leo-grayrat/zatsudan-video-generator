// Render Server: 接收浏览器发来的 EpisodeConfig JSON，调用纯 Node 渲染器（@napi-rs/canvas + sharp + ffmpeg）输出 mp4。
// 绕开 Remotion 4.x 在 Windows 上 bundling 卡死的问题。
//
// 端点：
//   GET  /health          — 检查 ffmpeg/canvas 可用性
//   POST /render          — 提交任务，立即返回 {id}
//   GET  /status/:id      — 轮询 queued/running/done/failed
//   GET  /download/:id    — 下载 mp4
//
// 用法：node server/render-server.mjs
// 端口：5181（Vite 在 5180）

import http from "node:http";
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderEpisode } from "./renderer.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PORT = +(process.env.RENDER_PORT ?? 5181);
const RENDER_DIR = path.join(ROOT, "out", "render");

const queue = [];
let running = null;

function send(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(body));
}

function logLine(stream, jobId, buf) {
  const lines = buf.toString("utf8").split(/\r?\n/).filter(Boolean);
  for (const line of lines) {
    console.log(`[render:${jobId}] ${line}`);
    stream.write(`[render] ${line}\n`);
  }
}

async function checkFfmpeg() {
  return new Promise((resolve) => {
    const p = spawn("ffmpeg", ["-version"]);
    let out = "";
    p.stdout.on("data", (b) => (out += b.toString()));
    p.on("close", (code) => {
      resolve({
        available: code === 0,
        version: out.split("\n")[0] ?? null,
      });
    });
    p.on("error", () => resolve({ available: false, version: null }));
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/health") {
    const ff = await checkFfmpeg();
    return send(res, 200, {
      ok: true,
      node: process.version,
      ffmpeg: ff,
      canvas: { available: true, engine: "@napi-rs/canvas + sharp" },
      queueLength: queue.length,
      running: running?.id ?? null,
    });
  }

  if (req.method === "GET" && req.url?.startsWith("/status/")) {
    const id = req.url.slice("/status/".length).split("?")[0];
    if (id === running?.id) {
      return send(res, 200, {
        id,
        status: "running",
        positionInQueue: 0,
        startedAt: running.startedAt,
        elapsedMs: Date.now() - running.startedAt,
        progress: running.progress ?? 0,
      });
    }
    const idx = queue.findIndex((q) => q.id === id);
    if (idx >= 0) {
      return send(res, 200, { id, status: "queued", positionInQueue: idx + 1 });
    }
    const outFile = path.join(RENDER_DIR, `${id}.mp4`);
    try {
      const stat = await fs.stat(outFile);
      return send(res, 200, { id, status: "done", sizeBytes: stat.size, downloadUrl: `/download/${id}` });
    } catch {
      const errFile = path.join(RENDER_DIR, `${id}.error.txt`);
      try {
        const err = await fs.readFile(errFile, "utf8");
        return send(res, 200, { id, status: "failed", error: err });
      } catch {
        return send(res, 404, { error: "not_found" });
      }
    }
  }

  if (req.method === "GET" && req.url?.startsWith("/download/")) {
    const id = req.url.slice("/download/".length).split("?")[0];
    const file = path.join(RENDER_DIR, `${id}.mp4`);
    try {
      const stat = await fs.stat(file);
      res.writeHead(200, {
        "Content-Type": "video/mp4",
        "Content-Length": stat.size,
        "Content-Disposition": `attachment; filename="episode-${id}.mp4"`,
        "Access-Control-Allow-Origin": "*",
      });
      const buf = await fs.readFile(file);
      res.end(buf);
    } catch {
      send(res, 404, { error: "file_not_found", id });
    }
    return;
  }

  if (req.method === "POST" && req.url === "/render") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      let payload;
      try {
        payload = JSON.parse(body);
      } catch (e) {
        return send(res, 400, { error: "invalid_json", message: e.message });
      }
      if (!payload.config) {
        return send(res, 400, { error: "missing_config" });
      }
      await fs.mkdir(RENDER_DIR, { recursive: true });
      const jobId = `r${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
      const outFile = path.join(RENDER_DIR, `${jobId}.mp4`);

      send(res, 202, { id: jobId, status: "queued" });

      queue.push({
        id: jobId,
        config: payload.config,
        outFile,
        startedAt: Date.now(),
        progress: 0,
      });
      drain();
    });
    return;
  }

  send(res, 404, { error: "not_found", url: req.url });
});

async function drain() {
  if (running) return;
  const job = queue.shift();
  if (!job) return;
  running = job;
  job.startedAt = Date.now();
  console.log(`[render:${job.id}] start`);
  try {
    await renderEpisode(job.config, job.outFile, (p) => {
      job.progress = p;
      process.stdout.write(`[render:${job.id}] progress ${(p * 100).toFixed(0)}%\n`);
    });
    console.log(`[render:${job.id}] done → ${job.outFile}`);
  } catch (err) {
    console.error(`[render:${job.id}] failed:`, err);
    try {
      await fs.writeFile(path.join(RENDER_DIR, `${job.id}.error.txt`), String(err.message ?? err));
    } catch {
      // ignore
    }
  } finally {
    running = null;
    setImmediate(drain);
  }
}

server.listen(PORT, () => {
  console.log(`[render-server] listening on http://127.0.0.1:${PORT}`);
  console.log(`[render-server] cwd: ${ROOT}`);
});
