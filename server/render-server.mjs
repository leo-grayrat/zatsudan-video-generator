// Render Server: 接收浏览器发来的 EpisodeConfig JSON，调用 Remotion CLI 渲染 mp4。
// 同时提供一个"快速查看"接口返回 ffmpeg / node 版本，便于排错。
//
// 用法：node server/render-server.mjs
// 端口：5181（Vite 在 5180）

import http from "node:http";
import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PORT = +(process.env.RENDER_PORT ?? 5181);
const RENDER_DIR = path.join(ROOT, "out", "render");

// 任务队列（一次只跑一个渲染）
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

function runRender({ config, outFile }, jobId, stream) {
  return new Promise((resolve, reject) => {
    const args = [
      "remotion",
      "render",
      "Episode",
      outFile,
      "--props",
      JSON.stringify(config),
      "--concurrency",
      "1",
      "--log",
      "info",
    ];
    console.log(`[render:${jobId}] spawn npx ${args.join(" ")}`);
    const child = spawn("npx", args, { cwd: ROOT, env: process.env });
    child.stdout.on("data", (b) => logLine(stream, jobId, b));
    child.stderr.on("data", (b) => logLine(stream, jobId, b));
    child.on("close", (code) => {
      stream.write(`[render] exit code: ${code}\n`);
      code === 0 ? resolve(outFile) : reject(new Error(`remotion render exit ${code}`));
    });
    child.on("error", (err) => {
      stream.write(`[render] spawn error: ${err.message}\n`);
      reject(err);
    });
  });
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
      });
    }
    const idx = queue.findIndex((q) => q.id === id);
    if (idx >= 0) {
      return send(res, 200, { id, status: "queued", positionInQueue: idx + 1 });
    }
    // 查文件是否已存在（完成）
    const outFile = path.join(RENDER_DIR, `${id}.mp4`);
    try {
      const stat = await fs.stat(outFile);
      return send(res, 200, { id, status: "done", sizeBytes: stat.size, downloadUrl: `/download/${id}` });
    } catch {
      return send(res, 404, { error: "not_found" });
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

      // 立即返回 jobId，client 轮询 /status/:id
      send(res, 202, { id: jobId, status: "queued" });

      const job = {
        id: jobId,
        config: payload.config,
        outFile,
        startedAt: Date.now(),
      };
      queue.push(job);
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
  try {
    await runRender({ config: job.config, outFile: job.outFile }, job.id, process.stdout);
  } catch (err) {
    // 记录到一份失败清单（写空文件占位）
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
