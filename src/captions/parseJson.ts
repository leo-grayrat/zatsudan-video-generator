import type { Cue } from "../types";

export interface JsonCue {
  start: number;
  end: number;
  speakerId?: string;
  speaker?: string;
  text: string;
}

export function parseJson(input: JsonCue[] | { cues: JsonCue[] }, defaultSpeaker = "spk-1"): Cue[] {
  const arr = Array.isArray(input) ? input : input.cues;
  return arr.map((c) => ({
    start: +c.start,
    end: +c.end,
    speakerId: c.speakerId ?? c.speaker ?? defaultSpeaker,
    text: String(c.text ?? ""),
  })).filter((c) => Number.isFinite(c.start) && Number.isFinite(c.end));
}
