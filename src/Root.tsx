import React from "react";
import { Composition } from "remotion";
import { episodeSchema } from "./schema/episodeSchema";
import { Episode } from "./compositions/Episode";
import { FPS, DEFAULT_W, DEFAULT_H } from "./types";
import type { EpisodeConfig } from "./types";

export const DEFAULT_CONFIG: EpisodeConfig = {
  meta: { title: "Untitled", episodeNo: 1, date: "", fps: FPS, width: DEFAULT_W, height: DEFAULT_H },
  speakers: [],
  tracks: [],
  cues: [],
  style: {
    layout: "horizontal",
    highlight: "scaleBrightness",
    caption: "bar",
    background: { type: "gradient", colorFrom: "#1a1d24", colorTo: "#2a2233", angle: 180 },
    waveform: { enabled: false, position: "aboveCaption", height: 60, color: "#ffffff" },
  },
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Episode"
      component={Episode as any}
      durationInFrames={30 * 60}
      fps={FPS}
      width={DEFAULT_W}
      height={DEFAULT_H}
      schema={episodeSchema}
      defaultProps={DEFAULT_CONFIG as any}
    />
  );
};
