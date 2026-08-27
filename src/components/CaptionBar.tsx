import React from "react";
import { useCurrentFrame, interpolate, Easing, AbsoluteFill, useVideoConfig } from "remotion";
import { staticFile } from "remotion";
import type { Cue, Speaker } from "../types";
import { STANDARD_EASE } from "../types";

interface Props {
  cues: Cue[];
  speakers: Speaker[];
  currentTimeSec: number;
  width: number;
}

export const CaptionBar: React.FC<Props> = ({ cues, speakers, currentTimeSec, width }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = cues.find((c) => currentTimeSec >= c.start && currentTimeSec < c.end);
  if (!active) return null;
  const speaker = speakers.find((s) => s.id === active.speakerId);
  const color = speaker?.color ?? "#ffffff";
  const fontFamily = speaker?.fontFamily ?? "Noto Sans CJK SC, Inter, sans-serif";
  const textColor = speaker?.textColor ?? "#ffffff";

  const local = (currentTimeSec - active.start) * fps;
  const enter = interpolate(local, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...STANDARD_EASE) });
  const leave = interpolate(local, [Math.max(0, (active.end - active.start) * fps - 6), (active.end - active.start) * fps], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...STANDARD_EASE) });
  const opacity = Math.min(enter, leave);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: width * 0.08,
          right: width * 0.08,
          bottom: 48,
          padding: "20px 36px",
          background: `linear-gradient(90deg, ${color}cc 0%, ${color}99 100%)`,
          borderRadius: 16,
          opacity,
          fontFamily,
          color: textColor,
          fontSize: 44,
          fontWeight: 600,
          lineHeight: 1.35,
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
