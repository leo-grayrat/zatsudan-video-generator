import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { episodeSchema } from "../schema/episodeSchema";
import type { EpisodeConfig, Speaker } from "../types";
import { EASE_CURVES } from "../types";
import { DEFAULT_CONFIG } from "../app/state";
import { BackgroundLayer } from "../components/BackgroundLayer";
import { CaptionBar } from "../components/CaptionBar";
import { CaptionNamed } from "../components/CaptionNamed";
import { CaptionGalgame } from "../components/CaptionGalgame";
import { CaptionCenter } from "../components/CaptionCenter";
import { SpeakerLayout } from "../components/SpeakerLayout";
import { SpeakerAvatar } from "../components/SpeakerAvatar";
import { WaveformBar } from "../components/WaveformBar";

const isStudio = typeof process !== "undefined" && process.env?.NODE_ENV !== "production";

function resolveProps(raw: unknown): EpisodeConfig {
  if (isStudio) {
    const result = episodeSchema.safeParse(raw ?? {});
    if (result.success) return result.data as EpisodeConfig;
    const fallback = episodeSchema.safeParse({});
    if (fallback.success) return fallback.data as EpisodeConfig;
    return DEFAULT_CONFIG;
  }
  return raw as EpisodeConfig;
}

function computeDurationSec(cues: { end: number }[]): number {
  if (cues.length === 0) return 60;
  let max = 0;
  for (const c of cues) {
    if (c.end > max) max = c.end;
  }
  return max;
}

const MasterAudio: React.FC = () => {
  const [exists, setExists] = useState<boolean | null>(null);
  useEffect(() => {
    void fetch(staticFile("mixed.wav"), { method: "HEAD" })
      .then((r) => setExists(r.ok))
      .catch(() => setExists(false));
  }, []);
  if (exists === null || !exists) return null;
  return <Audio src={staticFile("mixed.wav")} />;
};

export const Episode: React.FC<EpisodeConfig> = (rawProps) => {
  const props = resolveProps(rawProps);
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  // 响应来自 StudioConfigPanel 的配置变化（仅在浏览器渲染时有效）
  const [override, setOverride] = useState<EpisodeConfig | null>(null);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (e: Event) => {
      const ce = e as CustomEvent<EpisodeConfig>;
      setOverride(ce.detail);
    };
    window.addEventListener("episodeConfigChange", handler);
    return () => window.removeEventListener("episodeConfigChange", handler);
  }, []);

  const effective: EpisodeConfig = override ?? props;

  const currentTimeSec = frame / fps;
  const activeCue = effective.cues.find(
    (c) => currentTimeSec >= c.start && currentTimeSec < c.end,
  );
  const currentSpeakerId: string | null = activeCue?.speakerId ?? null;
  const currentSpeaker: Speaker | undefined =
    effective.speakers.find((s) => s.id === currentSpeakerId) ?? undefined;

  const durationSec = computeDurationSec(effective.cues);
  const totalFrames = Math.max(1, Math.round(durationSec * effective.meta.fps));

  const { layout, highlight, caption, background, waveform, easing, captionOverrides, highlightOverrides, layoutOverrides } = effective.style;
  const ease = EASE_CURVES[easing ?? "standard"];

  // 波形位置（从 width 居中，向下偏 caption 上方或头像下方）
  const waveformX = width / 2;
  const captionBottom = captionOverrides?.bottom ?? 48;
  const waveformY = caption === "galgame"
    ? height - captionBottom - (captionOverrides?.boxHeight ?? 220) - 20
    : height - captionBottom - 140;

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={totalFrames}>
        <BackgroundLayer
          config={background}
          width={effective.meta.width}
          height={effective.meta.height}
        />

        <SpeakerLayout
          speakers={effective.speakers}
          currentSpeakerId={currentSpeakerId}
          layout={layout}
          highlight={highlight}
          highlightOverrides={highlightOverrides ?? {}}
          layoutOverrides={layoutOverrides ?? {}}
          width={width}
          height={height}
          ease={ease}
        >
          {(p) => <SpeakerAvatar {...p} />}
        </SpeakerLayout>

        {waveform.enabled && waveform.position === "underAvatar" && currentSpeaker && (
          <WaveformBar
            speakerId={currentSpeaker.id}
            fps={fps}
            width={Math.min(width * 0.6, 720)}
            height={waveform.height}
            color={waveform.color}
            shape={waveform.shape ?? "bars"}
            position={{ x: waveformX, y: height * 0.55 }}
          />
        )}

        {caption === "bar" && (
          <CaptionBar
            cues={effective.cues}
            speakers={effective.speakers}
            currentTimeSec={currentTimeSec}
            width={width}
            overrides={captionOverrides ?? {}}
            ease={ease}
          />
        )}
        {caption === "named" && (
          <CaptionNamed
            cues={effective.cues}
            speakers={effective.speakers}
            currentTimeSec={currentTimeSec}
            width={width}
            overrides={captionOverrides ?? {}}
            ease={ease}
          />
        )}
        {caption === "galgame" && (
          <CaptionGalgame
            cues={effective.cues}
            speakers={effective.speakers}
            currentTimeSec={currentTimeSec}
            width={width}
            height={height}
            overrides={captionOverrides ?? {}}
            ease={ease}
          />
        )}
        {caption === "center" && (
          <CaptionCenter
            cues={effective.cues}
            speakers={effective.speakers}
            currentTimeSec={currentTimeSec}
            width={width}
            overrides={captionOverrides ?? {}}
            ease={ease}
          />
        )}

        {waveform.enabled && waveform.position === "aboveCaption" && currentSpeaker && (
          <WaveformBar
            speakerId={currentSpeaker.id}
            fps={fps}
            width={Math.min(width * 0.6, 720)}
            height={waveform.height}
            color={waveform.color}
            shape={waveform.shape ?? "bars"}
            position={{ x: waveformX, y: waveformY }}
          />
        )}

        <MasterAudio />
      </Sequence>

      {isStudio && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 4,
            display: "flex",
            zIndex: 9999,
            pointerEvents: "none",
          }}
        >
          {effective.cues.map((c, i) => {
            const speaker = effective.speakers.find((s) => s.id === c.speakerId);
            const left = (c.start / Math.max(durationSec, 0.0001)) * 100;
            const w = ((c.end - c.start) / Math.max(durationSec, 0.0001)) * 100;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: `${left}%`,
                  width: `${w}%`,
                  top: 0,
                  bottom: 0,
                  backgroundColor: speaker?.color ?? "#ffffff",
                }}
              />
            );
          })}
          {currentSpeaker && (
            <div
              style={{
                position: "absolute",
                top: -3,
                bottom: -3,
                width: 2,
                left: `${(currentTimeSec / Math.max(durationSec, 0.0001)) * 100}%`,
                backgroundColor: "#ffffff",
                boxShadow: "0 0 4px rgba(0,0,0,0.8)",
              }}
            />
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};
