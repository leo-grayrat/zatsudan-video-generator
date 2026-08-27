import type { Cue } from "../types";
import { parseSrt, parseVtt } from "../captions/parseSrtVtt";
import { parseJson } from "../captions/parseJson";

export async function importSubtitleFile(file: File, defaultSpeaker = "speaker1"): Promise<Cue[]> {
  const text = await file.text();
  const name = file.name.toLowerCase();
  try {
    if (name.endsWith(".srt")) return parseSrt(text, defaultSpeaker);
    if (name.endsWith(".vtt")) return parseVtt(text, defaultSpeaker);
    if (name.endsWith(".json")) return parseJson(JSON.parse(text), defaultSpeaker);
    throw new Error("不支持的字幕格式（仅接受 .srt / .vtt / .json）");
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    throw new Error(`字幕解析失败：${msg}`);
  }
}
