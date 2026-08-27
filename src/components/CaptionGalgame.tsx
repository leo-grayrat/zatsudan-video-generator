import React from "react";
import { useCurrentFrame, interpolate, Easing, AbsoluteFill } from "remotion";
import type { Cue, Speaker } from "../types";
import { STANDARD_EASE } from "../types";

interface Props {
  cues: Cue[];
  speakers: Speaker[];
  currentTimeSec: number;
  width: number;
  height: number;
}

// Galgame 式：底栏+姓名框（左侧）+台词区（右侧）。左下角 240x60 姓名框，右下台词区。
export const CaptionGalgame: React.FC<Props> = ({ cues, speakers, currentTimeSec, width, height }) => {
  const active = cues.find((c) => currentTimeSec >= c.start && currentTimeSec < c.end);
  if (!active) return null;
  const speaker = speakers.find((s) => s.id === active.speakerId);
  const color = speaker?.color ?? "#ffffff";
  const glow = speaker?.glowColor ?? color;
  const fontFamily = speaker?.fontFamily ?? "Noto Sans CJK SC, Inter, sans-serif";

  const local = currentTimeSec - active.start;
  const enter = interpolate(local, [0, 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...STANDARD_EASE) });
  const leave = interpolate(currentTimeSec, [active.end - 0.2, active.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...STANDARD_EASE) });
  const opacity = Math.min(enter, leave);

  const boxW = width * 0.86;
  const boxLeft = (width - boxW) / 2;
  const boxH = 220;
  const boxBottom = 48;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: boxLeft,
          right: boxLeft,
          bottom: boxBottom,
          height: boxH,
          background: "rgba(8,10,16,0.78)",
          border: `2px solid ${glow}`,
          borderRadius: 10,
          opacity,
          padding: "20px 28px 20px 280px",
          fontFamily,
          color: "#f4f4f4",
          fontSize: 38,
          fontWeight: 500,
          lineHeight: 1.45,
          boxShadow: `0 0 24px ${glow}55 inset, 0 8px 24px rgba(0,0,0,0.5)`,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -2,
            top: -2,
            bottom: -2,
            width: 260,
            background: `linear-gradient(180deg, ${color} 0%, ${color}dd 100%)`,
            borderTopLeftRadius: 10,
            borderBottomLeftRadius: 10,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#0a0a0a",
            fontSize: 30,
            fontWeight: 800,
            letterSpacing: "0.05em",
            borderRight: `2px solid ${glow}`,
          }}
        >
          {speaker?.name ?? active.speakerId}
        </div>
        <div style={{ display: "flex", alignItems: "center", height: "100%" }}>
          {active.text}
        </div>
      </div>
    </AbsoluteFill>
  );
};
