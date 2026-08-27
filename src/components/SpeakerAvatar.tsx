import React from "react";
import { Img, staticFile, useCurrentFrame, interpolate, Easing, spring, useCurrentScale } from "remotion";
import type { HighlightKind, Speaker } from "../types";
import { STANDARD_EASE } from "../types";

export interface SpeakerAvatarProps {
  speaker: Speaker;
  isActive: boolean;
  highlight: HighlightKind;
  size: number;
  position: { x: number; y: number };
}

const TRANSITION_FRAMES = 5; // ~150ms @ 30fps
const CROSS_FRAMES = 2; // ~80ms @ 30ms

export const SpeakerAvatar: React.FC<SpeakerAvatarProps> = ({ speaker, isActive, highlight, size, position }) => {
  const frame = useCurrentFrame();
  const color = speaker.color;
  const fontFamily = speaker.fontFamily ?? "Noto Sans CJK SC, Inter, sans-serif";

  // 用 spring 处理 active 切换：frame 单调递增，spring(0) 在 isActive 变化后重新从 0 开始
  // Remotion 的 spring 需要一个 frame delta。我们用 isActive 作 key 触发 remount 不优雅，
  // 改用显式插值：以 isActive 切换时刻为锚点。
  // 简化策略：用 frame 与一个 ref 跟踪"上次 isActive 切换的 frame" 算 delta。
  const lastChangeRef = React.useRef<number>(0);
  const wasActiveRef = React.useRef<boolean>(isActive);
  if (wasActiveRef.current !== isActive) {
    lastChangeRef.current = frame;
    wasActiveRef.current = isActive;
  }
  const since = frame - lastChangeRef.current;
  const t = interpolate(since, [0, TRANSITION_FRAMES], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...STANDARD_EASE),
  });

  // 当前帧对应的"目标值"
  const targetScale = isActive ? 1.0 : 0.85;
  const fromScale = isActive ? 0.85 : 1.0;
  const scale = interpolate(t, [0, 1], [fromScale, targetScale]);
  const targetBrightness = isActive ? 1.0 : 0.55;
  const fromBrightness = isActive ? 0.55 : 1.0;
  const brightness = interpolate(t, [0, 1], [fromBrightness, targetBrightness]);
  const targetOpacity = isActive ? 1.0 : 0.55;
  const fromOpacity = isActive ? 0.55 : 1.0;
  const opacity = interpolate(t, [0, 1], [fromOpacity, targetOpacity]);
  const labelColor = isActive ? color : "#9aa0a6";

  const labelStyle: React.CSSProperties = {
    marginTop: 14,
    fontFamily,
    color: labelColor,
    fontSize: 22,
    fontWeight: 600,
    textShadow: "0 0 6px rgba(0,0,0,0.9), 0 0 2px rgba(0,0,0,1), 1px 1px 0 #fff, -1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff",
    letterSpacing: "0.02em",
    textAlign: "center",
  };

  const containerStyle: React.CSSProperties = {
    position: "absolute",
    left: position.x - size / 2,
    top: position.y - size / 2,
    width: size,
    height: size + 56,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
  };

  if (highlight === "scaleBrightness") {
    return (
      <div style={containerStyle}>
        <div
          style={{
            width: size,
            height: size,
            borderRadius: 9999,
            overflow: "hidden",
            transform: `scale(${scale})`,
            filter: `brightness(${brightness}) saturate(${isActive ? 1.0 : 0.6})`,
            transformOrigin: "center center",
          }}
        >
          <Img
            src={staticFile(speaker.avatar)}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
        <div style={labelStyle}>{speaker.name}</div>
      </div>
    );
  }

  // glowDimOthers
  const haloColor = speaker.glowColor ?? speaker.color;
  const ringColor = color;
  return (
    <div style={containerStyle}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: 9999,
          boxShadow: isActive
            ? `0 0 32px 8px ${haloColor}, 0 0 0 4px ${ringColor}`
            : "0 0 0 2px rgba(255,255,255,0.08)",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 9999,
            overflow: "hidden",
            opacity,
            filter: isActive ? "grayscale(0)" : "grayscale(0.9)",
          }}
        >
          <Img
            src={staticFile(speaker.avatar)}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        </div>
      </div>
      <div style={labelStyle}>{speaker.name}</div>
    </div>
  );
};
