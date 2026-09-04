import React from "react";
import { useCurrentFrame, interpolate, Easing, AbsoluteFill } from "remotion";
import type { Cue, Speaker, CaptionOverrides } from "../types";
import { STANDARD_EASE } from "../types";

interface Props {
  cues: Cue[];
  speakers: Speaker[];
  currentTimeSec: number;
  width: number;
  height: number;
  overrides: CaptionOverrides;
  ease?: [number, number, number, number];
}

// Galgame 式：底栏+姓名框（左侧）+台词区（右侧）。左下角姓名框，右下台词区。
export const CaptionGalgame: React.FC<Props> = ({ cues, speakers, currentTimeSec, width, height, overrides, ease = STANDARD_EASE }) => {
  const active = cues.find((c) => currentTimeSec >= c.start && currentTimeSec < c.end);
  if (!active) return null;
  const speaker = speakers.find((s) => s.id === active.speakerId);
  const color = speaker?.color ?? "#ffffff";
  const glow = speaker?.glowColor ?? color;
  const fontFamily = speaker?.fontFamily ?? "Noto Sans CJK SC, Inter, sans-serif";
  const textColor = overrides.textColor ?? "#f4f4f4";
  const fontSize = overrides.fontSize ?? 38;
  const fontWeight = overrides.fontWeight ?? 500;
  const lineHeight = overrides.lineHeight ?? 1.45;
  const nameFontSize = overrides.nameFontSize ?? 30;
  const nameBoxWidth = overrides.nameBoxWidth ?? 260;
  const boxHeight = overrides.boxHeight ?? 220;
  const bottom = overrides.bottom ?? 48;
  const borderRadius = overrides.borderRadius ?? 10;

  const local = currentTimeSec - active.start;
  const enter = interpolate(local, [0, overrides.enterSeconds ?? 0.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...ease) });
  const leave = interpolate(currentTimeSec, [active.end - (overrides.leaveSeconds ?? 0.2), active.end], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(...ease) });
  const opacity = Math.min(enter, leave);

  const marginX = overrides.marginX ?? 0.07;
  const boxW = width * (1 - 2 * marginX);
  const boxLeft = width * marginX;
  const padding = overrides.padding ?? `20px 28px 20px ${nameBoxWidth + 20}px`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          left: boxLeft,
          right: boxLeft,
          bottom,
          height: boxHeight,
          background: "rgba(8,10,16,0.78)",
          border: `2px solid ${glow}`,
          borderRadius,
          opacity,
          padding,
          fontFamily,
          color: textColor,
          fontSize,
          fontWeight,
          lineHeight,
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
            width: nameBoxWidth,
            background: `linear-gradient(180deg, ${color} 0%, ${color}dd 100%)`,
            borderTopLeftRadius: borderRadius,
            borderBottomLeftRadius: borderRadius,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#0a0a0a",
            fontSize: nameFontSize,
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