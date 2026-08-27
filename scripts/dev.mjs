// 同时启动 Vite dev server（Web App, 5180）和 render server（视频渲染, 5181）。
// Ctrl+C 时一起停。

import { spawn } from "node:child_process";
import process from "node:process";

function start(name, cmd, args, color) {
  const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"], shell: process.platform === "win32" });
  const prefix = `\x1b[${color}m[${name}]\x1b[0m`;
  child.stdout.on("data", (b) => process.stdout.write(b.toString().split(/\r?\n/).filter(Boolean).map((l) => `${prefix} ${l}\n`).join("")));
  child.stderr.on("data", (b) => process.stderr.write(b.toString().split(/\r?\n/).filter(Boolean).map((l) => `${prefix} ${l}\n`).join("")));
  child.on("exit", (code) => {
    console.log(`${prefix} exited with code ${code}`);
  });
  return child;
}

const vite = start("vite", "npx", ["vite", "--port", "5180", "--host", "127.0.0.1"], "36");
const render = start("render", "node", ["server/render-server.mjs"], "35");

const shutdown = () => {
  vite.kill("SIGTERM");
  render.kill("SIGTERM");
  setTimeout(() => process.exit(0), 200);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
