// 纯 Node 渲染器：接收 EpisodeConfig，按帧合成 PNG，再用 ffmpeg 串成 mp4。
// 绕开 Remotion 4.x 在 Windows 的 bundling 卡死问题。

import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createCanvas, loadImage } from "@napi-rs/canvas";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");

function computeLayout(layout, speakers, width, height) {
  const n = speakers.length;
  if (layout === "vertical") {
    const size = Math.min(height / (n * 1.8), 260);
    return speakers.map((_, i) => ({
      size,
      position: { x: width * 0.18, y: (height / (n + 1)) * (i + 1) },
    }));
  }
  if (layout === "hostWithGuests") {
    if (n === 0) return [];
    const hostSize = 300;
    const guestSize = 180;
    const out = [{
      size: hostSize,
      position: { x: width / 2, y: height * 0.28 },
    }];
    const guests = n - 1;
    if (guests > 0) {
      const startX = width / 2 - ((guests - 1) * 240) / 2;
      for (let i = 0; i < guests; i++) {
        out.push({
          size: guestSize,
          position: { x: startX + i * 240, y: height * 0.62 },
        });
      }
    }
    return out;
  }
  if (layout === "arc") {
    const cx = width / 2;
    const cy = height * 1.2;
    const r = Math.min(width * 0.4, height * 0.6);
    const size = 220;
    return speakers.map((_, i) => {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.5;
      return { size, position: { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r } };
    });
  }
  const size = Math.min(width / (n * 1.6), 280);
  return speakers.map((_, i) => ({
    size,
    position: { x: ((i + 0.5) * width) / n, y: height * 0.32 },
  }));
}

async function loadAvatar(speaker, size) {
  if (!speaker.avatar) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${speaker.color}"/><text x="100" y="120" text-anchor="middle" font-family="sans-serif" font-size="80" fill="#fff" font-weight="700">${(speaker.name || "?").slice(0, 1)}</text></svg>`;
    return await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  }
  const p = path.join(PUBLIC, speaker.avatar);
  try {
    return await sharp(p).resize(size, size).png().toBuffer();
  } catch {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${speaker.color}"/><text x="100" y="120" text-anchor="middle" font-family="sans-serif" font-size="80" fill="#fff" font-weight="700">${(speaker.name || "?").slice(0, 1)}</text></svg>`;
    return await sharp(Buffer.from(svg)).resize(size, size).png().toBuffer();
  }
}

function easeInOut(t, kind = "standard") {
  if (kind === "linear") return t;
  if (kind === "soft") return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  if (kind === "snappy") return t < 0.5 ? 2.6 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function activeCueAt(cues, t) {
  return cues.find((c) => t >= c.start && t < c.end);
}

function drawBackground(ctx, cfg, width, height) {
  if (cfg.type === "solid") {
    ctx.fillStyle = cfg.color ?? "#101418";
    ctx.fillRect(0, 0, width, height);
    return;
  }
  if (cfg.type === "gradient") {
    const from = cfg.colorFrom ?? "#1a1d24";
    const to = cfg.colorTo ?? "#2a2233";
    const angle = ((cfg.angle ?? 180) - 90) * Math.PI / 180;
    const cx = width / 2;
    const cy = height / 2;
    const r = Math.hypot(width, height) / 2;
    const dx = Math.cos(angle) * r;
    const dy = Math.sin(angle) * r;
    const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
    grad.addColorStop(0, from);
    grad.addColorStop(1, to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    return;
  }
  ctx.fillStyle = cfg.color ?? "#0a0c10";
  ctx.fillRect(0, 0, width, height);
}

function hexToRgba(hex, alpha = 1) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawAvatars(rc, activeId, frame) {
  const { ctx, cfg, avatarImgs, layout } = rc;
  for (let i = 0; i < cfg.speakers.length; i++) {
    const s = cfg.speakers[i];
    const spec = layout[i];
    const isActive = s.id === activeId;
    const targetScale = isActive ? 1.0 : 0.85;
    const scale = targetScale;
    const radius = (spec.size * scale) / 2;

    if (cfg.style.highlight === "glowDimOthers" && isActive) {
      const halo = s.glowColor ?? s.color;
      ctx.save();
      ctx.shadowColor = halo;
      ctx.shadowBlur = 40;
      ctx.beginPath();
      ctx.arc(spec.position.x, spec.position.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(spec.position.x, spec.position.y, radius, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = s.color;
      ctx.stroke();
    }

    ctx.save();
    ctx.beginPath();
    ctx.arc(spec.position.x, spec.position.y, radius, 0, Math.PI * 2);
    ctx.clip();
    const img = avatarImgs.get(s.id);
    if (img) {
      try {
        ctx.drawImage(img, spec.position.x - radius, spec.position.y - radius, radius * 2, radius * 2);
      } catch {
        ctx.fillStyle = s.color;
        ctx.fillRect(spec.position.x - radius, spec.position.y - radius, radius * 2, radius * 2);
      }
    } else {
      ctx.fillStyle = s.color;
      ctx.fillRect(spec.position.x - radius, spec.position.y - radius, radius * 2, radius * 2);
    }
    ctx.restore();

    if (cfg.style.highlight === "scaleBrightness" && !isActive) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(spec.position.x, spec.position.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fill();
      ctx.restore();
    }

    if (cfg.style.highlight === "focusDimOthers" && !isActive) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(spec.position.x, spec.position.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.75)";
      ctx.fill();
      ctx.restore();
    }

    ctx.font = `700 ${s.fontSize ?? 24}px ${s.fontFamily ?? "sans-serif"}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = isActive ? "#fff" : "#9aa0a6";
    ctx.fillText(s.name, spec.position.x, spec.position.y + radius + 10);
  }
}

function drawCaptionBar(rc, activeCue) {
  if (!activeCue) return;
  const { ctx, cfg, width, height } = rc;
  const speaker = cfg.speakers.find((s) => s.id === activeCue.speakerId);
  const color = speaker?.color ?? "#ffffff";
  const fontFamily = speaker?.fontFamily ?? "sans-serif";
  const textColor = speaker?.textColor ?? "#ffffff";

  if (cfg.style.caption === "bar") {
    const barH = 80;
    const barW = width * 0.84;
    const x = (width - barW) / 2;
    const y = height - 48 - barH;
    ctx.fillStyle = hexToRgba(color, 0.85);
    ctx.fillRect(x, y, barW, barH);
    ctx.font = `700 40px ${fontFamily}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = textColor;
    ctx.fillText(activeCue.text, x + 30, y + barH / 2);
  } else if (cfg.style.caption === "named") {
    ctx.font = `700 28px ${fontFamily}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = color;
    ctx.fillRect(width * 0.08, height - 180, 200, 40);
    ctx.fillStyle = "#0a0a0a";
    ctx.fillText(speaker?.name ?? "", width * 0.08 + 16, height - 180 + 6);
    ctx.font = `600 38px ${fontFamily}`;
    ctx.fillStyle = textColor;
    ctx.fillText(activeCue.text, width * 0.08, height - 130);
  } else if (cfg.style.caption === "galgame") {
    const boxW = width * 0.86;
    const boxH = 220;
    const boxX = (width - boxW) / 2;
    const boxY = height - 48 - boxH;
    ctx.fillStyle = "rgba(8,10,16,0.85)";
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = speaker?.glowColor ?? color;
    ctx.lineWidth = 2;
    ctx.strokeRect(boxX, boxY, boxW, boxH);
    ctx.fillStyle = color;
    ctx.fillRect(boxX, boxY, 260, boxH);
    ctx.fillStyle = "#0a0a0a";
    ctx.font = `800 30px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(speaker?.name ?? "", boxX + 130, boxY + boxH / 2);
    ctx.fillStyle = "#f4f4f4";
    ctx.font = `500 38px ${fontFamily}`;
    ctx.textAlign = "left";
    ctx.fillText(activeCue.text, boxX + 290, boxY + boxH / 2, boxW - 320);
  } else if (cfg.style.caption === "center") {
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.font = `700 32px ${fontFamily}`;
    ctx.fillText(speaker?.name ?? "", width / 2, height * 0.40);
    ctx.fillStyle = textColor;
    ctx.font = `700 64px ${fontFamily}`;
    ctx.fillText(activeCue.text, width / 2, height * 0.52, width * 0.8);
  }
}

function cfg_waveformEnabled(cfg) {
  return cfg.style.waveform.enabled && cfg.style.waveform.position !== "off";
}

function drawWaveform(rc, activeCue, frame) {
  if (!cfg_waveformEnabled(rc.cfg)) return;
  const { ctx, cfg, width, height } = rc;
  const speaker = cfg.speakers.find((s) => s.id === activeCue?.speakerId);
  if (!speaker) return;
  const color = cfg.style.waveform.color;
  const wfH = cfg.style.waveform.height;
  const wfY = cfg.style.caption === "galgame" ? height - 48 - 220 - wfH - 8 : height - 48 - 80 - wfH - 8;
  const wfX = width / 2;
  const wfW = Math.min(width * 0.6, 720);
  const samples = 80;
  ctx.fillStyle = hexToRgba(color, 0.7);
  for (let i = 0; i < samples; i++) {
    const phase = (frame / 30) + i * 0.1;
    const h = (Math.abs(Math.sin(phase) * Math.cos(phase * 0.7)) * 0.5 + 0.5) * wfH;
    const w = wfW / samples * 0.7;
    const x = wfX - wfW / 2 + (i * wfW) / samples;
    if (cfg.style.waveform.shape === "mirror") {
      ctx.fillRect(x, wfY + (wfH - h) / 2, w, h);
    } else {
      ctx.fillRect(x, wfY + wfH - h, w, h);
    }
  }
}

async function fileExists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", args);
    let err = "";
    p.stderr.on("data", (b) => (err += b.toString()));
    p.on("close", (code) => code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}\n${err.slice(-2000)}`)));
  });
}

export async function renderEpisode(config, outFile, onProgress) {
  const fps = config.meta.fps || 30;
  const width = config.meta.width || 1920;
  const height = config.meta.height || 1080;
  const maxEnd = config.cues.reduce((m, c) => Math.max(m, c.end), 0);
  const durationSec = Math.max(30, maxEnd + 2);
  const totalFrames = Math.ceil(durationSec * fps);

  const tmpDir = path.join(path.dirname(outFile), `.frames-${path.basename(outFile)}`);
  await fs.mkdir(tmpDir, { recursive: true });

  const layout = computeLayout(config.style.layout, config.speakers, width, height);
  const avatarImgs = new Map();
  for (const s of config.speakers) {
    const buf = await loadAvatar(s, 320);
    try {
      avatarImgs.set(s.id, await loadImage(buf));
    } catch {
      avatarImgs.set(s.id, null);
    }
  }

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext("2d");
  const rc = { ctx, cfg: config, width, height, avatarImgs, layout };

  for (let f = 0; f < totalFrames; f++) {
    const t = f / fps;
    drawBackground(ctx, config.style.background, width, height);
    const active = activeCueAt(config.cues, t);
    drawAvatars(rc, active?.speakerId ?? null, f);
    if (active) {
      const localT = t - active.start;
      const localEnd = active.end - t;
      let alpha = 1;
      const easingKind = config.style.easing ?? "standard";
      if (localT < 0.2) alpha = easeInOut(localT / 0.2, easingKind);
      if (localEnd < 0.2) alpha = easeInOut(localEnd / 0.2, easingKind);
      ctx.globalAlpha = alpha;
      drawCaptionBar(rc, active);
      if (cfg_waveformEnabled(config)) drawWaveform(rc, active, f);
      ctx.globalAlpha = 1;
    } else {
      drawCaptionBar(rc, undefined);
      if (cfg_waveformEnabled(config)) drawWaveform(rc, undefined, f);
    }
    const png = canvas.toBuffer("image/png");
    const framePath = path.join(tmpDir, `f${String(f).padStart(6, "0")}.png`);
    await fs.writeFile(framePath, png);
    if (onProgress) onProgress((f + 1) / totalFrames);
  }

  const mixedAudio = path.join(PUBLIC, "mixed.wav");
  const hasAudio = await fileExists(mixedAudio);
  const args = [
    "-y",
    "-framerate", String(fps),
    "-i", path.join(tmpDir, "f%06d.png"),
  ];
  if (hasAudio) {
    args.push("-i", mixedAudio);
    args.push("-c:a", "aac", "-b:a", "192k");
  }
  args.push(
    "-c:v", "libx264", "-preset", "fast", "-crf", "20",
    "-pix_fmt", "yuv420p",
    "-vf", `scale=${width}:${height}:flags=lanczos`,
  );
  if (hasAudio) args.push("-shortest");
  args.push(outFile);

  await runFfmpeg(args);
  await fs.rm(tmpDir, { recursive: true, force: true });
  return { outFile, frames: totalFrames, durationSec };
}
