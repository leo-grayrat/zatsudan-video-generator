import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, interpolate, Easing, staticFile } from "remotion";
import { Noise } from "@remotion/noise";
import type { BackgroundConfig } from "../types";

export const BackgroundLayer: React.FC<{ config: BackgroundConfig; width: number; height: number }> = ({ config, width, height }) => {
  const frame = useCurrentFrame();
  if (config.type === "solid") {
    return <AbsoluteFill style={{ backgroundColor: config.color ?? "#101418" }} />;
  }
  if (config.type === "gradient") {
    const angle = config.angle ?? 180;
    const from = config.colorFrom ?? "#1a1d24";
    const to = config.colorTo ?? "#2a2233";
    return (
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${angle}deg, ${from} 0%, ${to} 100%)`,
        }}
      />
    );
  }
  if (config.type === "image") {
    const dim = config.dim ?? 0.4;
    const blur = config.blur ?? 0;
    return (
      <AbsoluteFill>
        <Img
          src={staticFile(config.image ?? "")}
          style={{ width, height, objectFit: "cover", filter: `blur(${blur}px) brightness(${1 - dim})` }}
        />
      </AbsoluteFill>
    );
  }
  // noise
  const seed = 1;
  const t = interpolate(frame, [0, 600], [0, 1], { easing: Easing.linear, extrapolateRight: "repeat" });
  return (
    <AbsoluteFill style={{ backgroundColor: config.color ?? "#0a0c10" }}>
      <Noise speed={0.1} circleRadius={2} maxOffset={config.noiseScale ?? 60} seed={seed} />
    </AbsoluteFill>
  );
};
