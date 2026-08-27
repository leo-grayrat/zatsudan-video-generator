import React from "react";
import { AbsoluteFill, Img, useCurrentFrame, interpolate, staticFile } from "remotion";
import { noise2D } from "@remotion/noise";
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
  // noise：用 SVG 噪点纹理（避免依赖 @remotion/noise 在 SSR 中出错）
  const scale = config.noiseScale ?? 60;
  const t = frame;
  const dots: React.ReactNode[] = [];
  for (let i = 0; i < 200; i++) {
    const x = noise2D(`x${i}`, t * 0.05, 0) * width;
    const y = noise2D(`y${i}`, 0, t * 0.05) * height;
    const a = (noise2D(`a${i}`, t * 0.02, 0) + 1) / 2;
    dots.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: x,
          top: y,
          width: scale * 0.1,
          height: scale * 0.1,
          borderRadius: 9999,
          backgroundColor: `rgba(255,255,255,${a * 0.05})`,
        }}
      />,
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: config.color ?? "#0a0c10" }}>
      {dots}
    </AbsoluteFill>
  );
};
