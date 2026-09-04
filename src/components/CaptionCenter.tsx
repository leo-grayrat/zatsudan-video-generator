import React from "react";
import { useCurrentFrame, interpolate, Easing, AbsoluteFill, useVideoConfig } from "remotion";
import type { Cue, Speaker, CaptionOverrides } from "../types";
import { STANDARD_EASE } from "../types";

interface Props {
  cues: Cue[];
  speakers: Speaker[];
  currentTimeSec: number;
  width: number;
  overrides: CaptionOverrides;
  ease?: [number, number, number, number];
}

export const CaptionCenter: React.FC<Props> = ({ cues, speakers, currentTimeSec, width, overrides, ease = STANDARD_EASE }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = cues.find((c) => currentTimeSec >= c.start && currentTimeSec < c.end);
  if (!active) return null;
  const speaker = speakers.find((s) => s.id === active.speakerId);
  const color = speaker?.color ?? "#ffffff";
  const fontFamily = speaker?.fontFamily ?? "Noto Sans CJK SC, Inter, sans-serif";
  const textColor = overrides.textColor ?? speaker?.textColor ?? "#ffffff";
  const fontSize = overrides.fontSize ?? 64;
  const fontWeight = overrides.fontWeight ?? 700;
  const lineHeight = overrides.lineHeight ?? 1.25;
  const nameFontSize = overrides.nameFontSize ?? 32;

  const local = (currentTimeSec - active.start) * fps;
  const durationFrames = (active.end - active.start) * fps;
  const enterFrames = (overrides.enterSeconds ?? 5 / fps) * fps;
  const leaveFrames = (overrides.leaveSeconds ?? 5 / fps) * fps;
  const enter = interpolate(local, [0, enterFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...ease) });
  const leave = interpolate(local, [Math.max(0, durationFrames - leaveFrames), durationFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...ease) });
  const opacity = Math.min(enter, leave);
  const scale = 0.96 + 0.04 * enter;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: `0 ${width * 0.1}px`,
      }}
    >
      <div
        style={{
          color,
          fontSize: nameFontSize,
          fontWeight: 700,
          letterSpacing: "0.1em",
          marginBottom: 20,
          opacity,
          transform: `translateY(${(1 - enter) * -8}px)`,
          textShadow: "0 0 16px rgba(0,0,0,0.8)",
        }}
      >
        {speaker?.name ?? active.speakerId}
      </div>
      <div
        style={{
          color: textColor,
          fontSize,
          fontWeight,
          lineHeight,
          textAlign: "center",
          fontFamily,
          opacity,
          transform: `scale(${scale})`,
          textShadow: "0 0 24px rgba(0,0,0,0.9), 0 4px 8px rgba(0,0,0,0.6)",
        }}
      >
        {active.text}
      </div>
    </AbsoluteFill>
  );
};