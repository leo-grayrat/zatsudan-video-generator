import type { EpisodeConfig } from "../types";

export const STORAGE_KEY = "zatsudanConfig";
export const WIZARD_DONE_KEY = "zatsudanWizardDone";
export const PRESETS_KEY = "zatsudanCustomPresets";

export type PresetMap = Record<string, EpisodeConfig["style"]>;

export const loadPresets = (): PresetMap => {
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    return raw ? (JSON.parse(raw) as PresetMap) : {};
  } catch {
    return {};
  }
};

export const savePresets = (map: PresetMap): void => {
  try {
    localStorage.setItem(PRESETS_KEY, JSON.stringify(map));
  } catch {
    // 忽略写入失败（例如隐私模式）
  }
};

export const DEFAULT_CONFIG: EpisodeConfig = {
  meta: { title: "未命名节目", episodeNo: 1, date: "", fps: 30, width: 1920, height: 1080 },
  speakers: [],
  tracks: [],
  cues: [],
  style: {
    layout: "horizontal",
    highlight: "scaleBrightness",
    caption: "bar",
    background: { type: "gradient", colorFrom: "#1a1d24", colorTo: "#2a2233", angle: 180 },
    waveform: { enabled: true, position: "aboveCaption", height: 60, color: "#ffffff" },
  },
};
