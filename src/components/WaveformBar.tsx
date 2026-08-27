import React, { useEffect, useState } from "react";
import { useCurrentFrame, staticFile, useDelayRender } from "remotion";

interface WaveformData {
  fps: number;
  samplesPerFrame: number;
  peaks: number[];
}

interface WaveformBarProps {
  speakerId: string;
  fps: number;
  width: number;
  height: number;
  color: string;
  position: { x: number; y: number };
  sampleCount?: number;
}

const withAlpha = (color: string, alpha: number): string => {
  const a = Math.round(Math.max(0, Math.min(1, alpha)) * 255).toString(16).padStart(2, "0");
  if (color.startsWith("#") && (color.length === 7 || color.length === 4)) {
    const hex =
      color.length === 4
        ? color.slice(1).split("").map((c) => c + c).join("")
        : color.slice(1);
    return `rgba(${parseInt(hex.slice(0, 2), 16)}, ${parseInt(hex.slice(2, 4), 16)}, ${parseInt(hex.slice(4, 6), 16)}, 0.7)`;
  }
  if (color.startsWith("rgb")) {
    return color.replace(/rgba?\(([^)]+)\)/, (_, body: string) => `rgba(${body.split(",").slice(0, 3).join(",")}, ${alpha})`);
  }
  return `${color}${a}`;
};

export const WaveformBar: React.FC<WaveformBarProps> = ({ speakerId, fps, width, height, color, position, sampleCount = 80 }) => {
  const frame = useCurrentFrame();
  const [data, setData] = useState<WaveformData | null>(null);
  const { delayRender, continueRender } = useDelayRender();

  useEffect(() => {
    const handle = delayRender(`Loading waveform ${speakerId}`);
    let cancelled = false;
    fetch(staticFile(`waveforms/${speakerId}.json`))
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((json: WaveformData) => {
        if (!cancelled) setData(json);
      })
      .catch(() => {
        // 静默：缺波形文件时仍可继续渲染
      })
      .finally(() => {
        continueRender(handle);
      });
    return () => {
      cancelled = true;
      // 卸载时若仍未 continue，强制放行
      continueRender(handle);
    };
  }, [speakerId, delayRender, continueRender]);

  // 始终占位（避免布局塌陷），无数据时全 0 高度
  const half = Math.floor(sampleCount / 2);
  const barWidth = width / sampleCount;
  const fillColor = withAlpha(color, 0.7);
  const ratio = data && data.fps > 0 ? data.fps / fps : 1;
  const centerIdx = Math.floor(frame * ratio);

  const bars: React.ReactNode[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const offset = half - i;
    const dataIdx = centerIdx - offset;
    const peak = data && dataIdx >= 0 && dataIdx < data.peaks.length ? data.peaks[dataIdx] ?? 0 : 0;
    const falloff = 1 - Math.abs(offset) / (half + 1);
    const h = Math.max(2, peak * height * falloff);
    bars.push(
      <div
        key={i}
        style={{
          position: "absolute",
          left: i * barWidth,
          bottom: 0,
          width: barWidth * 0.6,
          height: h,
          marginLeft: barWidth * 0.2,
          backgroundColor: fillColor,
          borderRadius: 2,
        }}
      />,
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        left: position.x - width / 2,
        top: position.y - height / 2,
        width,
        height,
        pointerEvents: "none",
      }}
    >
      {bars}
    </div>
  );
};
