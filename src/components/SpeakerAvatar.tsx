import React from "react";
import { Img, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing } from "remotion";
import type { HighlightKind, Speaker, HighlightOverrides } from "../types";
import { STANDARD_EASE } from "../types";

export interface SpeakerAvatarProps {
  speaker: Speaker;
  isActive: boolean;
  highlight: HighlightKind;
  highlightOverrides: HighlightOverrides;
  size: number;
  position: { x: number; y: number };
  ease?: [number, number, number, number];
}

export const SpeakerAvatar: React.FC<SpeakerAvatarProps> = ({ speaker, isActive, highlight, highlightOverrides, size, position, ease = STANDARD_EASE }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = speaker.color;
  const fontFamily = speaker.fontFamily ?? "Noto Sans CJK SC, Inter, sans-serif";

  const inactiveScale = highlightOverrides.inactiveScale ?? 0.85;
  const inactiveBrightness = highlightOverrides.inactiveBrightness ?? 0.55;
  const inactiveSaturation = highlightOverrides.inactiveSaturation ?? 0.6;
  const inactiveOpacity = highlightOverrides.inactiveOpacity ?? 0.55;
  const inactiveGrayscale = highlightOverrides.inactiveGrayscale ?? 0.9;
  const glowBlur = highlightOverrides.glowBlur ?? 32;
  const glowSpread = highlightOverrides.glowSpread ?? 8;
  const ringWidth = highlightOverrides.ringWidth ?? 4;
  const transitionFrames = Math.max(1, Math.round((highlightOverrides.transitionSeconds ?? 5 / fps) * fps));

  const lastChangeRef = React.useRef<number>(0);
  const wasActiveRef = React.useRef<boolean>(isActive);
  if (wasActiveRef.current !== isActive) {
    lastChangeRef.current = frame;
    wasActiveRef.current = isActive;
  }
  const since = frame - lastChangeRef.current;
  const t = interpolate(since, [0, transitionFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(...ease),
  });

  const targetScale = isActive ? 1.0 : inactiveScale;
  const fromScale = isActive ? inactiveScale : 1.0;
  const scale = interpolate(t, [0, 1], [fromScale, targetScale]);
  const targetBrightness = isActive ? 1.0 : inactiveBrightness;
  const fromBrightness = isActive ? inactiveBrightness : 1.0;
  const brightness = interpolate(t, [0, 1], [fromBrightness, targetBrightness]);
  const targetOpacity = isActive ? 1.0 : inactiveOpacity;
  const fromOpacity = isActive ? inactiveOpacity : 1.0;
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

  const avatarNode = speaker.avatar ? (
    <Img
      src={staticFile(speaker.avatar)}
      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
    />
  ) : (
    <div style={{ width: "100%", height: "100%", background: color, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <span style={{ color: "#ffffff", fontSize: size * 0.4, fontWeight: 700, fontFamily, lineHeight: 1 }}>{(speaker.name || "?").slice(0, 1)}</span>
    </div>
  );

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
            filter: `brightness(${brightness}) saturate(${isActive ? 1.0 : inactiveSaturation})`,
            transformOrigin: "center center",
          }}
        >
          {avatarNode}
        </div>
        <div style={labelStyle}>{speaker.name}</div>
      </div>
    );
  }

  if (highlight === "focusDimOthers") {
    const focusOpacity = highlightOverrides.inactiveOpacity ?? 0.15;
    const focusGrayscale = highlightOverrides.inactiveGrayscale ?? 1;
    return (
      <div style={containerStyle}>
        <div
          style={{
            width: size,
            height: size,
            borderRadius: 9999,
            overflow: "hidden",
            opacity: isActive ? 1 : focusOpacity,
            filter: isActive ? "none" : `grayscale(${focusGrayscale})`,
          }}
        >
          {avatarNode}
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
            ? `0 0 ${glowBlur}px ${glowSpread}px ${haloColor}, 0 0 0 ${ringWidth}px ${ringColor}`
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
            filter: isActive ? "grayscale(0)" : `grayscale(${inactiveGrayscale})`,
          }}
        >
          {avatarNode}
        </div>
      </div>
      <div style={labelStyle}>{speaker.name}</div>
    </div>
  );
};