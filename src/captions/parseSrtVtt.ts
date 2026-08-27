import type { Cue } from "../types";

const TS_SRT = /(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/;
const TS_VTT = /(\d{2}):(\d{2}):(\d{2})\.(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})\.(\d{3})/;

function toSec(h: string, m: string, s: string, ms: string): number {
  return (+h) * 3600 + (+m) * 60 + (+s) + (+ms) / 1000;
}

function pickSpeaker(line: string, defaultId: string): { speakerId: string; text: string } {
  const m = line.match(/^([A-Za-z0-9_\-]+):\s*(.*)$/);
  if (m && m[1] && typeof m[2] === "string") return { speakerId: m[1], text: m[2] };
  return { speakerId: defaultId, text: line };
}

export function parseSrt(input: string, defaultSpeaker = "spk-1"): Cue[] {
  const blocks = input.replace(/\r/g, "").split(/\n\n+/).map((b) => b.trim()).filter(Boolean);
  const cues: Cue[] = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    let i = 0;
    if (/^\d+$/.test(lines[0] ?? "")) i = 1;
    const timeLine = lines[i] ?? "";
    const tm = timeLine.match(TS_SRT);
    if (!tm || !tm[1] || !tm[2] || !tm[3] || !tm[4] || !tm[5] || !tm[6] || !tm[7] || !tm[8]) continue;
    const start = toSec(tm[1], tm[2], tm[3], tm[4]);
    const end = toSec(tm[5], tm[6], tm[7], tm[8]);
    const textLines = lines.slice(i + 1).join(" ").trim();
    const { speakerId, text } = pickSpeaker(textLines, defaultSpeaker);
    cues.push({ start, end, speakerId, text });
  }
  return cues;
}

export function parseVtt(input: string, defaultSpeaker = "spk-1"): Cue[] {
  const cleaned = input.replace(/\r/g, "");
  const blocks = cleaned.split(/\n\n+/).map((b) => b.trim()).filter(Boolean).filter((b) => !/^WEBVTT/.test(b));
  const cues: Cue[] = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    const timeIdx = lines.findIndex((l) => l.includes("-->"));
    if (timeIdx < 0) continue;
    const timeLine = lines[timeIdx];
    if (!timeLine) continue;
    const tm = timeLine.match(TS_VTT);
    if (!tm || !tm[1] || !tm[2] || !tm[3] || !tm[4] || !tm[5] || !tm[6] || !tm[7] || !tm[8]) continue;
    const start = toSec(tm[1], tm[2], tm[3], tm[4]);
    const end = toSec(tm[5], tm[6], tm[7], tm[8]);
    const textLines = lines.slice(timeIdx + 1).join(" ").trim();
    const { speakerId, text } = pickSpeaker(textLines, defaultSpeaker);
    cues.push({ start, end, speakerId, text });
  }
  return cues;
}
