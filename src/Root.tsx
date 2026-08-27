import React from "react";
import { Composition } from "remotion";
import { Episode, episodeSchema } from "./compositions/Episode";
import { FPS, DEFAULT_W, DEFAULT_H } from "./types";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Episode"
        component={Episode}
        durationInFrames={30 * 60}
        fps={FPS}
        width={DEFAULT_W}
        height={DEFAULT_H}
        schema={episodeSchema}
        defaultProps={{
          meta: { title: "Untitled", episodeNo: 1, date: "", fps: FPS, width: DEFAULT_W, height: DEFAULT_H },
          speakers: [],
          tracks: [],
          cues: [],
          style: {
            layout: "horizontal",
            highlight: "scaleBrightness",
            caption: "bar",
            background: { type: "solid", color: "#101418" },
            waveform: { enabled: false, position: "aboveCaption", height: 40, color: "#ffffff" },
          },
        } as any}
      />
    </>
  );
};
