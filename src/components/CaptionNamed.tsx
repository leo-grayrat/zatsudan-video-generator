import React from "react";
import { useCurrentFrame, interpolate, Easing, AbsoluteFill } from "remotion";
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

export const CaptionNamed: React.FC<Props> = ({ cues, speakers, currentTimeSec, width, overrides, ease = STANDARD_EASE }) => {
  const active = cues.find((c) => currentTimeSec >= c.start && currentTimeSec < c.end);
  if (!active) return null;
  const speaker = speakers.find((s) => s.id === active.speakerId);
  const color = speaker?.color ?? "#ffffff";
  const fontFamily = speaker?.fontFamily ?? "Noto Sans CJK SC, Inter, sans-serif";
  const textColor = overrides.textColor ?? speaker?.textColor ?? "#ffffff";
  const fontSize = overrides.fontSize ?? 42;
  const fontWeight = overrides.fontWeight ?? 600;
  const lineHeight = overrides.lineHeight ?? 1.4;
  const nameFontSize = overrides.nameFontSize ?? 28;
  const bottom = overrides.bottom ?? 60;
  const marginX = overrides.marginX ?? 0.08;

  const local = (currentTimeSec - active.start);
  const enter = interpolate(local, [0, overrides.enterSeconds ?? 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...ease) });
  const leave = interpolate(currentTimeSec, [active.end - (overrides.leaveSeconds ?? 0.2), active.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...ease) });
  const opacity = Math.min(enter, leave);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: width * marginX,
          right: width * marginX,
          bottom,
          opacity,
          fontFamily,
        }}
      >
        <div
          style={{
            display: "inline-block",
            background: color,
            color: "#0a0a0a",
            padding: "6px 18px",
            borderRadius: 8,
            fontSize: nameFontSize,
            fontWeight: 700,
            marginBottom: 10,
            boxShadow: `0 4px 16px ${color}88`,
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
            textShadow: "0 2px 12px rgba(0,0,0,0.7)",
          }}
        >
          {active.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};