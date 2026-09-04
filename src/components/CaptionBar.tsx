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

export const CaptionBar: React.FC<Props> = ({ cues, speakers, currentTimeSec, width, overrides, ease = STANDARD_EASE }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = cues.find((c) => currentTimeSec >= c.start && currentTimeSec < c.end);
  if (!active) return null;
  const speaker = speakers.find((s) => s.id === active.speakerId);
  const color = speaker?.color ?? "#ffffff";
  const fontFamily = speaker?.fontFamily ?? "Noto Sans CJK SC, Inter, sans-serif";
  const textColor = overrides.textColor ?? speaker?.textColor ?? "#ffffff";
  const fontSize = overrides.fontSize ?? 44;
  const fontWeight = overrides.fontWeight ?? 600;
  const lineHeight = overrides.lineHeight ?? 1.35;
  const bottom = overrides.bottom ?? 48;
  const marginX = overrides.marginX ?? 0.08;
  const padding = overrides.padding ?? "20px 36px";
  const borderRadius = overrides.borderRadius ?? 16;

  const local = (currentTimeSec - active.start) * fps;
  const durationFrames = (active.end - active.start) * fps;
  const enterFrames = (overrides.enterSeconds ?? 6 / fps) * fps;
  const leaveFrames = (overrides.leaveSeconds ?? 6 / fps) * fps;
  const enter = interpolate(local, [0, enterFrames], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...ease) });
  const leave = interpolate(local, [Math.max(0, durationFrames - leaveFrames), durationFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...ease) });
  const opacity = Math.min(enter, leave);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: width * marginX,
          right: width * marginX,
          bottom,
          padding,
          background: `linear-gradient(90deg, ${color}cc 0%, ${color}99 100%)`,
          borderRadius,
          opacity,
          fontFamily,
          color: textColor,
          fontSize,
          fontWeight,
          lineHeight,
          letterSpacing: "0.01em",
          boxShadow: `0 8px 32px ${color}55`,
          backdropFilter: "blur(6px)",
          transform: `translateY(${(1 - enter) * 12}px)`,
        }}
      >
        {active.text}
      </div>
    </AbsoluteFill>
  );
};