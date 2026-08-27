import React from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { episodeSchema } from "../schema/episodeSchema";
import type { EpisodeConfig, Speaker } from "../types";
import { BackgroundLayer } from "../components/BackgroundLayer";
import { CaptionBar } from "../components/CaptionBar";
import { CaptionNamed } from "../components/CaptionNamed";
import { CaptionGalgame } from "../components/CaptionGalgame";
import { SpeakerLayout } from "../components/SpeakerLayout";
import { WaveformBar } from "../components/WaveformBar";

const isStudio =
  typeof process !== "undefined" && process.env?.NODE_ENV !== "production";

function resolveProps(raw: unknown): EpisodeConfig {
  if (isStudio) {
    const result = episodeSchema.safeParse(raw ?? {});
    if (result.success) {
      return result.data as EpisodeConfig;
    }
    const fallback = episodeSchema.safeParse({});
    if (fallback.success) {
      return fallback.data as EpisodeConfig;
    }
    return raw as EpisodeConfig;
  }
  return raw as EpisodeConfig;
}

function computeDurationSec(cues: { end: number }[]): number {
  if (cues.length === 0) return 60;
  let max = 0;
  for (const c of cues) {
    if (c.end > max) max = c.end;
  }
  return max;
}

export const Episode: React.FC<EpisodeConfig> = (rawProps) => {
  const props = resolveProps(rawProps);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const currentTimeSec = frame / fps;
  const activeCue = props.cues.find(
    (c) => currentTimeSec >= c.start && currentTimeSec < c.end,
  );
  const currentSpeakerId: string | null = activeCue?.speakerId ?? null;
  const currentSpeaker: Speaker | undefined =
    props.speakers.find((s) => s.id === currentSpeakerId) ?? undefined;

  const durationSec = computeDurationSec(props.cues);
  const totalFrames = Math.max(1, Math.round(durationSec * props.meta.fps));

  const { style, background, waveform, caption } = props.style;

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={totalFrames}>
        <BackgroundLayer
          config={background}
          width={props.meta.width}
          height={props.meta.height}
        />

        <SpeakerLayout
          speakers={props.speakers}
          currentSpeakerId={currentSpeakerId}
          layout={style}
          highlight={props.style.highlight}
          width={width}
          height={height}
        />

        {waveform.enabled && waveform.position === "underAvatar" && (
          <WaveformBar
            src={staticFile("mixed.wav")}
            width={width}
            height={waveform.height}
            color={waveform.color}
          />
        )}

        {caption === "bar" && (
          <CaptionBar
            cues={props.cues}
            speakers={props.speakers}
            currentTimeSec={currentTimeSec}
            width={width}
          />
        )}
        {caption === "named" && (
          <CaptionNamed
            cues={props.cues}
            speakers={props.speakers}
            currentTimeSec={currentTimeSec}
            width={width}
          />
        )}
        {caption === "galgame" && (
          <CaptionGalgame
            cues={props.cues}
            speakers={props.speakers}
            currentTimeSec={currentTimeSec}
            width={width}
            height={height}
          />
        )}

        {waveform.enabled && waveform.position === "aboveCaption" && (
          <WaveformBar
            src={staticFile("mixed.wav")}
            width={width}
            height={waveform.height}
            color={waveform.color}
          />
        )}

        <Audio src={staticFile("mixed.wav")} />
      </Sequence>

      {isStudio && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            display: "flex",
            zIndex: 9999,
            pointerEvents: "none",
          }}
        >
          {props.cues.map((c, i) => {
            const speaker = props.speakers.find((s) => s.id === c.speakerId);
            const left = (c.start / Math.max(durationSec, 0.0001)) * 100;
            const w =
              ((c.end - c.start) / Math.max(durationSec, 0.0001)) * 100;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: `${left}%`,
                  width: `${w}%`,
                  top: 0,
                  bottom: 0,
                  backgroundColor: speaker?.color ?? "#ffffff",
                }}
              />
            );
          })}
          {currentSpeaker && (
            <div
              style={{
                position: "absolute",
                top: -3,
                bottom: -3,
                width: 2,
                left: `${(currentTimeSec / Math.max(durationSec, 0.0001)) * 100}%`,
                backgroundColor: "#ffffff",
                boxShadow: "0 0 4px rgba(0,0,0,0.8)",
              }}
            />
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
