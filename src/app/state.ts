import type { EpisodeConfig } from "../types";

export const STORAGE_KEY = "zatsudanConfig";
export const WIZARD_DONE_KEY = "zatsudanWizardDone";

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
