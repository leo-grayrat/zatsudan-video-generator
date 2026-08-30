// Hallmark · macrostructure: Workbench · theme: Newsprint
// Knobs: 3 columns · left=目录(N6 masthead vibe) · center=预览+时轨 · right=编辑
// Nav archetype: N6 Newspaper masthead (next build rotates to N1b)
// Footer archetype: Ft2 Inline rule (in this app, realised at the App shell level)

import React, { useRef, useState, useEffect, useLayoutEffect } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Episode } from "../compositions/Episode";
import { tokens } from "./tokens";
import { STRINGS } from "./i18n";
import { LAYOUT_PRESETS, HIGHLIGHT_PRESETS, CAPTION_PRESETS, type LayoutPreset, type HighlightPreset, type CaptionPreset } from "./presets";
import { Button, Field, ColorInput, NumberField, Select, EmptyState, SectionHead, Rule, Confirm, BoolField } from "./ui";
import { DEFAULT_CONFIG, loadPresets, savePresets, type PresetMap } from "./state";
import { loadExample } from "./exampleLoader";
import { importSubtitleFile } from "./subtitleImport";
import { checkServer, startRender, pollJob, downloadUrl, type JobInfo } from "./renderClient";
import type { EpisodeConfig, Cue } from "../types";

function useElementSize(ref: React.RefObject<HTMLElement>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      setSize({ width: rect.width, height: rect.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

type Props = {
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
  onToast: (m: string, t?: "success" | "error" | "info") => void;
  onShowWizard: () => void;
};

type RenderState =
  | { kind: "idle" }
  | { kind: "queued"; jobId: string; positionInQueue: number }
  | { kind: "running"; jobId: string; startedAt: number }
  | { kind: "done"; jobId: string; sizeBytes?: number }
  | { kind: "failed"; error: string };

export const Workbench: React.FC<Props> = ({ config, onChange, onToast, onShowWizard }) => {
  const [section, setSection] = useState<"meta" | "speakers" | "tracks" | "cues" | "style">("meta");
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const playerRef = useRef<PlayerRef>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const previewSize = useElementSize(previewWrapRef);
  const totalFrames = useDurationFrames(config);
  const duration = totalFrames / config.meta.fps;
  const [renderState, setRenderState] = useState<RenderState>({ kind: "idle" });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [serverStatus, setServerStatus] = useState<{ ok: boolean; ffmpeg: boolean } | null>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const f = playerRef.current?.getCurrentFrame() ?? 0;
      setCurrentTime(f / config.meta.fps);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [config.meta.fps]);

  useEffect(() => {
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const ref = playerRef.current;
    ref?.addEventListener("play", onPlay);
    ref?.addEventListener("pause", onPause);
    return () => {
      ref?.removeEventListener("play", onPlay);
      ref?.removeEventListener("pause", onPause);
    };
  }, []);

  useEffect(() => {
    void checkServer().then((s) => setServerStatus({ ok: s.ok, ffmpeg: s.ffmpeg }));
  }, []);

  const togglePlay = () => {
    if (playing) playerRef.current?.pause();
    else playerRef.current?.play();
  };

  const seekTo = (sec: number) => {
    playerRef.current?.seekTo(Math.round(sec * config.meta.fps));
  };

  const onExport = () => {
    const text = JSON.stringify(config, null, 2);
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.meta.title || "episode"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast(STRINGS.toast.exportOk, "success");
  };

  const onImport = async (file: File) => {
    try {
      const text = await file.text();
      const next = JSON.parse(text) as EpisodeConfig;
      onChange(next);
      onToast(STRINGS.toast.importOk, "success");
    } catch (e) {
      onToast(STRINGS.toast.importFail(e instanceof Error ? e.message : String(e)), "error");
    }
  };

  const onLoadExample = () => {
    try {
      const ex = loadExample();
      onChange(ex);
      onToast(STRINGS.toast.exampleLoaded, "success");
    } catch (e) {
      onToast(STRINGS.toast.importFail(e instanceof Error ? e.message : String(e)), "error");
    }
  };

  const onReset = () => {
    if (!window.confirm("恢复默认会清空所有内容。确定继续？")) return;
    onChange(DEFAULT_CONFIG);
    onToast(STRINGS.toast.reset, "info");
  };

  const startRendering = async () => {
    setConfirmOpen(false);
    setServerStatus(null);
    const srv = await checkServer();
    setServerStatus({ ok: srv.ok, ffmpeg: srv.ffmpeg });
    if (!srv.ok) {
      onToast(STRINGS.workbench.renderNoServer + (srv.reason ? `（${srv.reason}）` : ""), "error");
      return;
    }
    if (!srv.ffmpeg) {
      onToast(STRINGS.workbench.renderNoFfmpeg, "error");
      return;
    }
    try {
      const { id } = await startRender(config);
      setRenderState({ kind: "queued", jobId: id, positionInQueue: 1 });
      onToast(STRINGS.workbench.renderStartHint, "info");
      const result = await pollJob(id, (info) => {
        if (info.status === "queued") setRenderState({ kind: "queued", jobId: id, positionInQueue: info.positionInQueue ?? 1 });
        else if (info.status === "running") {
          setRenderState((prev) => ({
            kind: "running",
            jobId: id,
            startedAt: prev.kind === "running" ? prev.startedAt : Date.now(),
          }));
        }
      });
      if (result.status === "done") {
        setRenderState({ kind: "done", jobId: id, sizeBytes: result.sizeBytes });
        onToast(STRINGS.workbench.renderDone, "success");
      } else {
        const err = result.error ?? "unknown";
        setRenderState({ kind: "failed", error: err });
        onToast(STRINGS.workbench.renderFailed(err), "error");
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setRenderState({ kind: "failed", error: msg });
      onToast(STRINGS.workbench.renderFailed(msg), "error");
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const subtitleRef = useRef<HTMLInputElement>(null);

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "minmax(220px, 260px) minmax(0, 1fr) minmax(320px, 380px)",
        height: "100%",
        background: tokens.color.paper,
      }}
    >
      {/* Left: 目录（N6 masthead vibe · 罗马数字章节号） */}
      <aside
        style={{
          background: tokens.color.paper,
          borderRight: `${tokens.rule.body} solid ${tokens.color.ink}`,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div style={{ padding: tokens.space[5], borderBottom: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}` }}>
          <div
            style={{
              fontSize: tokens.text.xs,
              color: tokens.color.inkMute,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              marginBottom: tokens.space[1],
              fontFamily: tokens.font.body,
            }}
          >
            {STRINGS.workbench.leftHeading}
          </div>
          <div
            style={{
              fontFamily: tokens.font.display,
              fontSize: tokens.text.lg,
              fontWeight: 700,
              color: tokens.color.ink,
              lineHeight: 1.2,
            }}
          >
            {config.meta.title || "未命名节目"}
          </div>
          <div
            style={{
              fontSize: tokens.text.xs,
              color: tokens.color.inkMute,
              marginTop: tokens.space[1],
              fontFamily: tokens.font.mono,
            }}
          >
            第 {config.meta.episodeNo} 期 · {config.meta.width}×{config.meta.height} · {config.meta.fps}fps
          </div>
        </div>

        <nav style={{ flex: 1, overflow: "auto" }}>
          <TocItem roman="I." label={STRINGS.workbench.projectMeta} active={section === "meta"} onClick={() => setSection("meta")} />
          <TocItem roman="II." label={STRINGS.workbench.speakers} count={config.speakers.length} active={section === "speakers"} onClick={() => setSection("speakers")} />
          <TocItem roman="III." label={STRINGS.workbench.tracks} count={config.tracks.length} active={section === "tracks"} onClick={() => setSection("tracks")} />
          <TocItem roman="IV." label={STRINGS.workbench.cues} count={config.cues.length} active={section === "cues"} onClick={() => setSection("cues")} />
          <TocItem roman="V." label={STRINGS.workbench.style} active={section === "style"} onClick={() => setSection("style")} />
        </nav>

        {/* 印刊块（左侧最显眼位置 — Hallmark: 主操作靠近导航） */}
        <div style={{ padding: tokens.space[5], borderTop: `${tokens.rule.heavy} solid ${tokens.color.ink}` }}>
          <div
            style={{
              fontSize: tokens.text.xs,
              color: tokens.color.inkMute,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              marginBottom: tokens.space[2],
            }}
          >
            第五节
          </div>
          <Button variant="primary" onClick={() => setConfirmOpen(true)} style={{ width: "100%", padding: "14px 18px", fontSize: tokens.text.md }} disabled={renderState.kind === "queued" || renderState.kind === "running"}>
            {renderState.kind === "running" ? "印刊中…" : STRINGS.workbench.renderButton}
          </Button>
          <RenderStatus state={renderState} />
        </div>

        <div style={{ padding: tokens.space[3], borderTop: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`, fontSize: tokens.text.xs, color: tokens.color.inkMute, lineHeight: 1.6 }}>
          改动已自动存到本机。Ctrl+Z 撤销。
        </div>
      </aside>

      {/* Center: 预览 + 时轨 */}
      <main style={{ display: "flex", flexDirection: "column", background: tokens.color.paperSunken, overflow: "hidden" }}>
        <div
          style={{
            padding: `${tokens.space[3]}px ${tokens.space[5]}px`,
            borderBottom: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: tokens.color.paper,
          }}
        >
          <div
            style={{
              fontFamily: tokens.font.display,
              fontSize: tokens.text.md,
              fontStyle: "italic",
              color: tokens.color.inkSoft,
            }}
          >
            {STRINGS.workbench.playerTitle}
          </div>
          <div style={{ display: "flex", gap: tokens.space[2] }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              style={{ display: "none" }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onImport(f);
                e.target.value = "";
              }}
            />
            <input
              ref={subtitleRef}
              type="file"
              accept=".srt,.vtt,.json"
              style={{ display: "none" }}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) {
                  try {
                    const cues = await importSubtitleFile(f, config.speakers[0]?.id ?? "speaker1");
                    onChange({ ...config, cues: [...config.cues, ...cues] });
                    onToast(STRINGS.cues.importedToast(cues.length), "success");
                  } catch (err) {
                    onToast(STRINGS.cues.importFail(err instanceof Error ? err.message : String(err)), "error");
                  }
                }
                e.target.value = "";
              }}
            />
            <Button variant="ghost" onClick={() => subtitleRef.current?.click()}>
              导入字幕
            </Button>
            <Button variant="ghost" onClick={() => fileInputRef.current?.click()}>
              读入配置
            </Button>
            <Button variant="ghost" onClick={onExport}>
              导出配置
            </Button>
            <Button variant="ghost" onClick={onLoadExample}>
              载入示例
            </Button>
            <Button variant="ghost" onClick={onReset}>
              恢复默认
            </Button>
          </div>
        </div>

        <div ref={previewWrapRef} style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", padding: tokens.space[5], overflow: "hidden" }}>
          <div
            style={{
              border: `${tokens.rule.heavy} solid ${tokens.color.ink}`,
              boxShadow: `6px 6px 0 ${tokens.color.ink}`,
              position: "relative",
              background: tokens.color.paper,
              overflow: "hidden",
              ...(previewSize.width > 0 && previewSize.height > 0
                ? fitContain(
                    Math.max(0, previewSize.width - 40),
                    Math.max(0, previewSize.height - 40),
                    config.meta.width,
                    config.meta.height,
                  )
                : { width: 0, height: 0 }),
            }}
          >
            <Player
              ref={playerRef}
              component={Episode as any}
              durationInFrames={totalFrames}
              fps={config.meta.fps}
              compositionWidth={config.meta.width}
              compositionHeight={config.meta.height}
              style={{ display: "block", width: "100%", height: "100%" }}
              controls={false}
              loop
              showVolumeControls={false}
              posterFillMode="player-size"
              inputProps={{ ...config }}
              clickToPlay={false}
              spaceKeyToPlayOrPause={false}
            />
          </div>
        </div>

        <div style={{ background: tokens.color.paper, borderTop: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}` }}>
          <div style={{ padding: `${tokens.space[3]}px ${tokens.space[5]}px ${tokens.space[2]}px` }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: tokens.space[3], marginBottom: tokens.space[2] }}>
              <span style={{ fontFamily: tokens.font.display, fontStyle: "italic", color: tokens.color.accent }}>—</span>
              <span style={{ fontSize: tokens.text.xs, color: tokens.color.inkMute, letterSpacing: "0.1em", textTransform: "uppercase", fontWeight: 600 }}>
                {STRINGS.workbench.timelineTitle}
              </span>
            </div>
            {config.cues.length === 0 ? (
              <div style={{ color: tokens.color.inkMute, fontSize: tokens.text.sm, padding: `${tokens.space[3]}px 0`, textAlign: "center" }}>
                {STRINGS.workbench.timelineEmpty}
              </div>
            ) : (
              <Timeline config={config} currentTime={currentTime} duration={duration} onSeek={seekTo} />
            )}
          </div>
          <div
            style={{
              height: 56,
              padding: `0 ${tokens.space[5]}px`,
              display: "flex",
              alignItems: "center",
              gap: tokens.space[3],
              borderTop: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`,
            }}
          >
            <Button variant="ghost" onClick={() => { playerRef.current?.seekTo(0); playerRef.current?.play(); }}>
              ⏮ {STRINGS.workbench.restartLabel}
            </Button>
            <Button variant="primary" onClick={togglePlay}>
              {playing ? `⏸ ${STRINGS.workbench.pauseLabel}` : `▶ ${STRINGS.workbench.playLabel}`}
            </Button>
            <div style={{ flex: 1 }} />
            <div style={{ fontFamily: tokens.font.mono, fontSize: tokens.text.sm, color: tokens.color.inkSoft }}>
              {fmtTime(currentTime)} <span style={{ color: tokens.color.inkMute }}>/</span> {fmtTime(duration)}
            </div>
          </div>
        </div>
      </main>

      {/* Right: 编辑 */}
      <aside
        style={{
          background: tokens.color.paper,
          borderLeft: `${tokens.rule.body} solid ${tokens.color.ink}`,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        <div style={{ flex: 1, overflow: "auto", padding: tokens.space[5] }}>
          {section === "meta" && <MetaEditor config={config} onChange={onChange} />}
          {section === "speakers" && <SpeakersEditor config={config} onChange={onChange} />}
          {section === "tracks" && <TracksEditor config={config} onChange={onChange} />}
          {section === "cues" && <CuesEditor config={config} onChange={onChange} />}
          {section === "style" && <StyleEditor config={config} onChange={onChange} />}
        </div>
      </aside>

      {confirmOpen && (
        <Confirm
          title={STRINGS.workbench.renderConfirmTitle}
          body={STRINGS.workbench.renderConfirmBody}
          confirmLabel={STRINGS.workbench.renderStart}
          cancelLabel={STRINGS.workbench.renderCancel}
          onConfirm={startRendering}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </div>
  );
};

const TocItem: React.FC<{ roman: string; label: string; count?: number; active: boolean; onClick: () => void }> = ({
  roman,
  label,
  count,
  active,
  onClick,
}) => (
  <button
    onClick={onClick}
    style={{
      width: "100%",
      textAlign: "left",
      background: active ? tokens.color.accentSoft : "transparent",
      color: active ? tokens.color.ink : tokens.color.inkSoft,
      border: "none",
      borderLeft: `${tokens.rule.heavy} solid ${active ? tokens.color.accent : "transparent"}`,
      padding: `${tokens.space[3]}px ${tokens.space[5]}px`,
      cursor: "pointer",
      display: "flex",
      alignItems: "baseline",
      gap: 12,
      fontFamily: tokens.font.body,
    }}
  >
    <span style={{ fontFamily: tokens.font.display, fontStyle: "italic", color: active ? tokens.color.accent : tokens.color.inkMute, fontSize: tokens.text.md, minWidth: 28 }}>
      {roman}
    </span>
    <span style={{ flex: 1, fontSize: tokens.text.base, fontWeight: active ? 700 : 500 }}>{label}</span>
    {typeof count === "number" && (
      <span style={{ fontSize: tokens.text.xs, color: tokens.color.inkMute, fontFamily: tokens.font.mono }}>{count}</span>
    )}
  </button>
);

const RenderStatus: React.FC<{ state: RenderState }> = ({ state }) => {
  if (state.kind === "idle") return null;
  let label = "";
  let color: string = tokens.color.inkMute;
  if (state.kind === "queued") {
    label = STRINGS.workbench.statusQueued + (state.positionInQueue > 0 ? `（前 ${state.positionInQueue} 个）` : "");
  } else if (state.kind === "running") {
    const elapsed = Math.floor((Date.now() - state.startedAt) / 1000);
    label = STRINGS.workbench.statusRunning + ` ${elapsed}s`;
    color = tokens.color.accent;
  } else if (state.kind === "done") {
    label = `${STRINGS.workbench.statusDone} · ${(state.sizeBytes! / 1024 / 1024).toFixed(1)} MB`;
    color = tokens.color.statusSuccess;
  } else if (state.kind === "failed") {
    label = `${STRINGS.workbench.statusFailed}：${state.error}`;
    color = tokens.color.statusError;
  }
  return (
    <div
      style={{
        marginTop: tokens.space[3],
        padding: `${tokens.space[2]}px ${tokens.space[3]}px`,
        background: tokens.color.paperSunken,
        border: `${tokens.rule.hair} solid ${color}`,
        fontSize: tokens.text.xs,
        color,
        fontFamily: tokens.font.mono,
        wordBreak: "break-all",
        lineHeight: 1.5,
      }}
    >
      {label}
      {state.kind === "done" && (
        <a
          href={downloadUrl(state.jobId)}
          download={`episode-${state.jobId}.mp4`}
          style={{
            display: "block",
            marginTop: tokens.space[2],
            color: tokens.color.ink,
            textDecoration: "underline",
            fontFamily: tokens.font.body,
            fontSize: tokens.text.sm,
          }}
        >
          ⬇ 下载 mp4
        </a>
      )}
    </div>
  );
};

const Timeline: React.FC<{ config: EpisodeConfig; currentTime: number; duration: number; onSeek: (s: number) => void }> = ({
  config,
  currentTime,
  duration,
  onSeek,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const sortedCues = [...config.cues].sort((a, b) => a.start - b.start);
  const total = Math.max(duration, sortedCues[sortedCues.length - 1]?.end ?? 0, 1);
  const colorFor = (id: string) => config.speakers.find((s) => s.id === id)?.color ?? tokens.color.inkMute;

  const onTrackClick = (e: React.MouseEvent) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, x / rect.width));
    onSeek(ratio * total);
  };

  return (
    <div
      ref={containerRef}
      onClick={onTrackClick}
      style={{
        position: "relative",
        height: 44,
        background: tokens.color.paperRaised,
        border: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`,
        overflow: "hidden",
        cursor: "pointer",
        display: "flex",
      }}
    >
      {sortedCues.map((c, i) => {
        const left = (c.start / total) * 100;
        const width = ((c.end - c.start) / total) * 100;
        return (
          <div
            key={i}
            title={`${fmtTime(c.start)} → ${fmtTime(c.end)}  ${c.text}`}
            style={{
              position: "absolute",
              left: `${left}%`,
              width: `${width}%`,
              top: 0,
              bottom: 0,
              background: colorFor(c.speakerId),
              borderRight: `1px solid ${tokens.color.paper}`,
              fontSize: 10,
              color: tokens.color.paper,
              padding: "2px 4px",
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
              fontFamily: tokens.font.body,
            }}
          >
            {c.text}
          </div>
        );
      })}
      <div
        style={{
          position: "absolute",
          left: `${(currentTime / total) * 100}%`,
          top: -2,
          bottom: -2,
          width: 2,
          background: tokens.color.ink,
          boxShadow: `0 0 0 1px ${tokens.color.paper}`,
          pointerEvents: "none",
        }}
      />
    </div>
  );
};

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec)) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function fitContain(containerW: number, containerH: number, compW: number, compH: number) {
  const scale = Math.min(containerW / compW, containerH / compH);
  return {
    width: compW * scale,
    height: compH * scale,
  };
}

function useDurationFrames(config: EpisodeConfig): number {
  const max = config.cues.reduce((m, c) => Math.max(m, c.end), 0);
  return Math.max(1, Math.round((max + 1) * config.meta.fps));
}

// ===== Right-pane editors =====

const MetaEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => (
  <div>
    <SectionHead number="I." title={STRINGS.meta.title} lede="给这一期起个名字。画幅与帧率一旦设定，下面所有步骤都按它来。" />
    <Field label={STRINGS.meta.title} required>
      <input
        type="text"
        value={config.meta.title}
        onChange={(e) => onChange({ ...config, meta: { ...config.meta, title: e.target.value } })}
        style={{
          ...inputBaseStyle(),
          fontFamily: tokens.font.display,
          fontSize: tokens.text.lg,
        }}
        placeholder="比如：游戏夜话 第 12 期"
      />
    </Field>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[3] }}>
      <Field label={STRINGS.meta.episodeNo} required>
        <input type="number" value={config.meta.episodeNo} min={1} step={1} onChange={(e) => onChange({ ...config, meta: { ...config.meta, episodeNo: +e.target.value } })} style={inputBaseStyle()} />
      </Field>
      <Field label={STRINGS.meta.date}>
        <input type="text" value={config.meta.date} onChange={(e) => onChange({ ...config, meta: { ...config.meta, date: e.target.value } })} placeholder="2026-08-27" style={inputBaseStyle()} />
      </Field>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: tokens.space[3] }}>
      <Field label={STRINGS.meta.fps}>
        <Select
          label=""
          value={String(config.meta.fps)}
          onChange={(v) => onChange({ ...config, meta: { ...config.meta, fps: +v } })}
          options={[
            { value: "24", label: "24" },
            { value: "25", label: "25" },
            { value: "30", label: "30" },
            { value: "60", label: "60" },
          ]}
        />
      </Field>
      <Field label={STRINGS.meta.width}>
        <Select
          label=""
          value={String(config.meta.width)}
          onChange={(v) => onChange({ ...config, meta: { ...config.meta, width: +v } })}
          options={[
            { value: "1280", label: "1280" },
            { value: "1920", label: "1920" },
            { value: "2560", label: "2560" },
            { value: "3840", label: "3840" },
          ]}
        />
      </Field>
      <Field label={STRINGS.meta.height}>
        <Select
          label=""
          value={String(config.meta.height)}
          onChange={(v) => onChange({ ...config, meta: { ...config.meta, height: +v } })}
          options={[
            { value: "720", label: "720" },
            { value: "1080", label: "1080" },
            { value: "1440", label: "1440" },
            { value: "2160", label: "2160" },
          ]}
        />
      </Field>
    </div>
  </div>
);

const inputBaseStyle = (): React.CSSProperties => ({
  background: "transparent",
  color: tokens.color.ink,
  border: "none",
  borderBottom: `${tokens.rule.body} solid ${tokens.color.ink}`,
  borderRadius: 0,
  padding: "6px 0",
  fontSize: tokens.text.base,
  outline: "none",
  fontFamily: tokens.font.body,
  width: "100%",
  boxSizing: "border-box",
});

const FineNum: React.FC<{
  label: string;
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
}> = ({ label, value, onChange, min, max, step }) => (
  <div>
    <div style={{ fontSize: tokens.text.xs, color: tokens.color.inkMute, marginBottom: 2 }}>{label}</div>
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value === "" ? undefined : +e.target.value)}
      style={inputBaseStyle()}
    />
  </div>
);

const FineStr: React.FC<{ label: string; value: string | undefined; onChange: (v: string | undefined) => void }> = ({ label, value, onChange }) => (
  <div>
    <div style={{ fontSize: tokens.text.xs, color: tokens.color.inkMute, marginBottom: 2 }}>{label}</div>
    <input
      type="text"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value === "" ? undefined : e.target.value)}
      style={inputBaseStyle()}
    />
  </div>
);

const SpeakersEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const add = () => {
    const idx = config.speakers.length + 1;
    const palette = ["#b3351a", "#3d6b3c", "#a6711a", "#1a1815", "#5a3d6b", "#1a4a5a"];
    onChange({ ...config, speakers: [...config.speakers, { id: `speaker${idx}`, name: `说话人 ${idx}`, color: palette[(idx - 1) % palette.length]!, avatar: "" }] });
  };
  const update = (i: number, patch: Partial<typeof config.speakers[number]>) =>
    onChange({ ...config, speakers: config.speakers.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const remove = (i: number) => onChange({ ...config, speakers: config.speakers.filter((_, j) => j !== i) });

  return (
    <div>
      <SectionHead number="II." title={STRINGS.speakers.title} lede="每位嘉宾起个名字、挑一个代表色。颜色会同时出现在头像、字幕和波形上。" />
      {config.speakers.length === 0 && <EmptyState icon="✶" message={STRINGS.speakers.empty} cta={{ label: STRINGS.speakers.add, onClick: add }} />}
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[4] }}>
        {config.speakers.map((s, i) => (
          <article key={i} style={{ paddingBottom: tokens.space[4], borderBottom: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: tokens.space[3], marginBottom: tokens.space[3] }}>
              <span style={{ fontFamily: tokens.font.display, fontStyle: "italic", color: tokens.color.accent, fontSize: tokens.text.md }}>{i + 1}.</span>
              <div style={{ width: 28, height: 28, borderRadius: 9999, background: s.color, border: `${tokens.rule.body} solid ${tokens.color.ink}` }} />
              <strong style={{ fontFamily: tokens.font.display, fontSize: tokens.text.md, flex: 1 }}>{s.name || "未命名"}</strong>
              <Button variant="danger" onClick={() => remove(i)}>{STRINGS.fields.remove}</Button>
            </div>
            <Field label={STRINGS.speakers.name}>
              <input type="text" value={s.name} onChange={(e) => update(i, { name: e.target.value })} style={inputBaseStyle()} />
            </Field>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[3] }}>
              <Field label={STRINGS.speakers.id}>
                <input type="text" value={s.id} onChange={(e) => update(i, { id: e.target.value.replace(/\s/g, "_") })} style={{ ...inputBaseStyle(), fontFamily: tokens.font.mono }} />
              </Field>
              <Field label={STRINGS.speakers.fontFamily}>
                <input type="text" value={s.fontFamily ?? ""} onChange={(e) => update(i, { fontFamily: e.target.value })} placeholder="PingFang SC" style={inputBaseStyle()} />
              </Field>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[3] }}>
              <Field label={STRINGS.speakers.color}>
                <ColorInput value={s.color} onChange={(v) => update(i, { color: v })} />
              </Field>
              <Field label={STRINGS.speakers.glowColor} hint="高亮时头像外圈的光环色">
                <ColorInput value={s.glowColor ?? ""} onChange={(v) => update(i, { glowColor: v || undefined })} />
              </Field>
            </div>
            <Field label={STRINGS.speakers.avatar} hint="public 下的相对路径">
              <input type="text" value={s.avatar} onChange={(e) => update(i, { avatar: e.target.value })} placeholder="avatars/laowang.png" style={inputBaseStyle()} />
            </Field>
          </article>
        ))}
      </div>
      {config.speakers.length > 0 && <div style={{ marginTop: tokens.space[5] }}><Button variant="primary" onClick={add}>{STRINGS.speakers.add}</Button></div>}
    </div>
  );
};

const TracksEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const add = () => onChange({ ...config, tracks: [...config.tracks, { speakerId: config.speakers[0]?.id ?? "", file: "" }] });
  const update = (i: number, patch: Partial<typeof config.tracks[number]>) =>
    onChange({ ...config, tracks: config.tracks.map((t, j) => (j === i ? { ...t, ...patch } : t)) });
  const remove = (i: number) => onChange({ ...config, tracks: config.tracks.filter((_, j) => j !== i) });

  return (
    <div>
      <SectionHead number="III." title={STRINGS.tracks.title} lede="为每位说话人关联一条分轨音频。系统会按说话人自动混音。" />
      {config.tracks.length === 0 && config.speakers.length > 0 && <EmptyState icon="✦" message={STRINGS.tracks.empty} cta={{ label: STRINGS.tracks.add, onClick: add }} />}
      {config.speakers.length === 0 && <EmptyState icon="!" message="请先在 II 里加说话人，再来关联音轨。" />}
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[4] }}>
        {config.tracks.map((t, i) => {
          const speaker = config.speakers.find((s) => s.id === t.speakerId);
          return (
            <article key={i} style={{ paddingBottom: tokens.space[4], borderBottom: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: tokens.space[3], marginBottom: tokens.space[3] }}>
                <span style={{ fontFamily: tokens.font.display, fontStyle: "italic", color: tokens.color.accent, fontSize: tokens.text.md }}>{i + 1}.</span>
                <div style={{ width: 14, height: 14, background: speaker?.color ?? tokens.color.inkMute }} />
                <strong style={{ fontFamily: tokens.font.display, fontSize: tokens.text.md, flex: 1 }}>{speaker?.name ?? "未关联"}</strong>
                <Button variant="danger" onClick={() => remove(i)}>{STRINGS.fields.remove}</Button>
              </div>
              <Field label={STRINGS.tracks.speakerId}>
                <Select
                  label=""
                  value={t.speakerId}
                  onChange={(v) => update(i, { speakerId: v })}
                  options={config.speakers.map((s) => ({ value: s.id, label: s.name || s.id }))}
                />
              </Field>
              <Field label={STRINGS.tracks.file} hint="public 下相对路径">
                <input type="text" value={t.file} onChange={(e) => update(i, { file: e.target.value })} placeholder="audio/laowang.wav" style={inputBaseStyle()} />
              </Field>
              <Field label={STRINGS.tracks.gainDb} hint="0 为原声">
                <input type="number" value={t.gainDb ?? 0} step={0.5} onChange={(e) => update(i, { gainDb: +e.target.value })} style={inputBaseStyle()} />
              </Field>
            </article>
          );
        })}
      </div>
      {config.speakers.length > 0 && config.tracks.length > 0 && <div style={{ marginTop: tokens.space[5] }}><Button variant="primary" onClick={add}>{STRINGS.tracks.add}</Button></div>}
    </div>
  );
};

const CuesEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const add = () => onChange({ ...config, cues: [...config.cues, { start: 0, end: 1, speakerId: config.speakers[0]?.id ?? "", text: "" }] });
  const update = (i: number, patch: Partial<Cue>) => onChange({ ...config, cues: config.cues.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const remove = (i: number) => onChange({ ...config, cues: config.cues.filter((_, j) => j !== i) });

  return (
    <div>
      <SectionHead number="IV." title={STRINGS.cues.title} lede="把字幕文件拖进来，自动按时间排好。也可以继续手填或改时间戳。" />
      <div style={{ display: "flex", gap: tokens.space[2], marginBottom: tokens.space[5] }}>
        <Button variant="primary" onClick={() => fileRef.current?.click()}>📂 导入字幕文件</Button>
        <Button variant="secondary" onClick={add}>+ 加一条台词</Button>
        <input ref={fileRef} type="file" accept=".srt,.vtt,.json" style={{ display: "none" }} onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) {
            try {
              const cues = await importSubtitleFile(f, config.speakers[0]?.id ?? "speaker1");
              onChange({ ...config, cues: [...config.cues, ...cues] });
            } catch (err) {
              // toast handled at parent
            }
          }
          e.target.value = "";
        }} />
      </div>
      {config.cues.length === 0 && <EmptyState icon="✎" message={STRINGS.cues.empty} />}
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[3] }}>
        {config.cues.map((c, i) => {
          const speaker = config.speakers.find((s) => s.id === c.speakerId);
          return (
            <div key={i} style={{ padding: tokens.space[3], background: tokens.color.paperRaised, border: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`, borderLeft: `${tokens.rule.body} solid ${speaker?.color ?? tokens.color.accent}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: tokens.space[2], marginBottom: tokens.space[2] }}>
                <span style={{ fontFamily: tokens.font.mono, fontSize: tokens.text.xs, color: tokens.color.inkMute, minWidth: 30 }}>#{i + 1}</span>
                <span style={{ fontFamily: tokens.font.mono, fontSize: tokens.text.xs, color: tokens.color.inkMute, flex: 1 }}>{c.start.toFixed(1)}s → {c.end.toFixed(1)}s</span>
                <Button variant="danger" onClick={() => remove(i)} style={{ padding: "2px 6px", fontSize: 10 }}>删</Button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "70px 70px 110px", gap: tokens.space[2] }}>
                <input type="number" step={0.1} min={0} value={c.start} onChange={(e) => update(i, { start: +e.target.value })} style={inputBaseStyle()} />
                <input type="number" step={0.1} min={0} value={c.end} onChange={(e) => update(i, { end: +e.target.value })} style={inputBaseStyle()} />
                <select value={c.speakerId} onChange={(e) => update(i, { speakerId: e.target.value })} style={{ ...inputBaseStyle(), appearance: "none" }}>
                  {config.speakers.map((s) => <option key={s.id} value={s.id}>{s.name || s.id}</option>)}
                </select>
              </div>
              <input type="text" value={c.text} onChange={(e) => update(i, { text: e.target.value })} placeholder="台词内容…" style={{ ...inputBaseStyle(), marginTop: tokens.space[2], fontSize: tokens.text.base }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StyleEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const applyPreset = (style: EpisodeConfig["style"]) => onChange({ ...config, style: { ...config.style, ...style } });

  const [presetName, setPresetName] = useState("");
  const [customPresets, setCustomPresets] = useState<PresetMap>(() => loadPresets());

  const saveCustomPreset = () => {
    const name = presetName.trim();
    if (!name) return;
    const next: PresetMap = { ...customPresets, [name]: config.style };
    setCustomPresets(next);
    savePresets(next);
    setPresetName("");
  };
  const removeCustomPreset = (name: string) => {
    const next: PresetMap = { ...customPresets };
    delete next[name];
    setCustomPresets(next);
    savePresets(next);
  };

  const updateBg = (patch: Partial<EpisodeConfig["style"]["background"]>) =>
    onChange({ ...config, style: { ...config.style, background: { ...config.style.background, ...patch } } });
  const updateWave = (patch: Partial<EpisodeConfig["style"]["waveform"]>) =>
    onChange({ ...config, style: { ...config.style, waveform: { ...config.style.waveform, ...patch } } });

  const captionOverrides = config.style.captionOverrides;
  const setCap = (patch: Partial<NonNullable<EpisodeConfig["style"]["captionOverrides"]>>) => {
    const merged: NonNullable<EpisodeConfig["style"]["captionOverrides"]> = { ...captionOverrides, ...patch };
    (Object.keys(merged) as (keyof NonNullable<EpisodeConfig["style"]["captionOverrides"]>)[]).forEach((k) => {
      if (merged[k] === undefined) delete merged[k];
    });
    onChange({
      ...config,
      style: { ...config.style, captionOverrides: Object.keys(merged).length > 0 ? merged : undefined },
    });
  };

  const highlightOverrides = config.style.highlightOverrides;
  const setHighlight = (patch: Partial<NonNullable<EpisodeConfig["style"]["highlightOverrides"]>>) => {
    const merged: NonNullable<EpisodeConfig["style"]["highlightOverrides"]> = { ...highlightOverrides, ...patch };
    (Object.keys(merged) as (keyof NonNullable<EpisodeConfig["style"]["highlightOverrides"]>)[]).forEach((k) => {
      if (merged[k] === undefined) delete merged[k];
    });
    onChange({
      ...config,
      style: { ...config.style, highlightOverrides: Object.keys(merged).length > 0 ? merged : undefined },
    });
  };

  const layoutOverrides = config.style.layoutOverrides;
  const setLayout = (patch: Partial<NonNullable<EpisodeConfig["style"]["layoutOverrides"]>>) => {
    const merged: NonNullable<EpisodeConfig["style"]["layoutOverrides"]> = { ...layoutOverrides, ...patch };
    (Object.keys(merged) as (keyof NonNullable<EpisodeConfig["style"]["layoutOverrides"]>)[]).forEach((k) => {
      if (merged[k] === undefined) delete merged[k];
    });
    onChange({
      ...config,
      style: { ...config.style, layoutOverrides: Object.keys(merged).length > 0 ? merged : undefined },
    });
  };

  const applyLayoutPreset = (p: LayoutPreset) => {
    onChange({ ...config, style: { ...config.style, layout: p.layout, layoutOverrides: p.overrides } });
  };
  const applyHighlightPreset = (p: HighlightPreset) => {
    onChange({ ...config, style: { ...config.style, highlight: p.highlight, highlightOverrides: p.overrides } });
  };
  const applyCaptionPreset = (p: CaptionPreset) => {
    onChange({ ...config, style: { ...config.style, caption: p.caption, captionOverrides: p.overrides } });
  };

  return (
    <div>
      <SectionHead number="V." title={STRINGS.style.title} lede="头像怎么排、字幕怎么压、波形放哪，一处可调。" />

      <div style={{ marginBottom: tokens.space[8] }}>
        <h3 style={{ ...eyebrowStyle() }}>{STRINGS.style.presetsTitle}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[2] }}>
          {STRINGS.style.presets.map((p) => (
            <button
              key={p.id}
              onClick={() => {
                const ps = PRESET_STYLES[p.id];
                if (ps) applyPreset(ps);
              }}
              style={{
                textAlign: "left",
                background: tokens.color.paperRaised,
                border: `${tokens.rule.body} solid ${tokens.color.ink}`,
                borderRadius: 0,
                padding: tokens.space[3],
                cursor: "pointer",
                fontFamily: tokens.font.body,
                transition: "background .12s, border-color .12s",
                position: "relative",
                minHeight: 70,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = tokens.color.paperSunken;
                e.currentTarget.style.borderColor = tokens.color.accent;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = tokens.color.paperRaised;
                e.currentTarget.style.borderColor = tokens.color.ink;
              }}
            >
              <div style={{ fontFamily: tokens.font.display, fontSize: tokens.text.md, fontWeight: 700, marginBottom: 2 }}>{p.label}</div>
              <div style={{ fontSize: tokens.text.xs, color: tokens.color.inkMute, lineHeight: 1.4 }}>{p.desc}</div>
            </button>
          ))}
        </div>

        <div style={{ marginTop: tokens.space[4] }}>
          <div style={{ fontSize: tokens.text.xs, color: tokens.color.inkSoft, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: tokens.space[2] }}>{STRINGS.style.savePresetTitle}</div>
          <div style={{ display: "flex", gap: tokens.space[2], marginBottom: tokens.space[3] }}>
            <input
              type="text"
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              placeholder={STRINGS.style.savePresetPlaceholder}
              style={{ ...inputBaseStyle(), flex: 1 }}
            />
            <button
              onClick={saveCustomPreset}
              disabled={!presetName.trim()}
              style={{
                background: presetName.trim() ? tokens.color.ink : tokens.color.ruleSoft,
                color: presetName.trim() ? tokens.color.paper : tokens.color.inkMute,
                border: `${tokens.rule.body} solid ${tokens.color.ink}`,
                borderRadius: 0,
                padding: `6px ${tokens.space[3]}`,
                cursor: presetName.trim() ? "pointer" : "not-allowed",
                fontFamily: tokens.font.body,
                fontSize: tokens.text.base,
                whiteSpace: "nowrap",
              }}
            >
              {STRINGS.style.savePresetButton}
            </button>
          </div>

          {Object.keys(customPresets).length > 0 && (
            <div>
              <div style={{ fontSize: tokens.text.xs, color: tokens.color.inkMute, fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: tokens.space[2] }}>{STRINGS.style.customPresetsTitle}</div>
              <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[2] }}>
                {Object.entries(customPresets).map(([name, style]) => (
                  <div key={name} style={{ display: "flex", alignItems: "center", gap: tokens.space[2], border: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`, padding: `${tokens.space[2]}px ${tokens.space[3]}px` }}>
                    <button
                      onClick={() => applyPreset(style)}
                      style={{ flex: 1, textAlign: "left", background: "transparent", border: "none", cursor: "pointer", fontFamily: tokens.font.body, fontSize: tokens.text.base, color: tokens.color.ink, padding: 0 }}
                    >
                      {name}
                    </button>
                    <button
                      onClick={() => removeCustomPreset(name)}
                      style={{ background: "transparent", border: "none", cursor: "pointer", fontFamily: tokens.font.body, fontSize: tokens.text.xs, color: tokens.color.accent, padding: 0 }}
                    >
                      {STRINGS.style.removePreset}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Field label={STRINGS.style.layoutTitle}>
        <PresetPicker
          presets={LAYOUT_PRESETS}
          onSelect={(id) => {
            const p = LAYOUT_PRESETS.find((x) => x.id === id);
            if (p) applyLayoutPreset(p);
          }}
        />
      </Field>

      <Field label={STRINGS.style.layoutFineTitle} hint={STRINGS.style.layoutFineHint}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: `${tokens.space[3]}px ${tokens.space[4]}px` }}>
          <FineNum label={STRINGS.style.layoutSizeCap} value={layoutOverrides?.sizeCap} min={0} onChange={(v) => setLayout({ sizeCap: v })} />
          <FineNum label={STRINGS.style.layoutSizeFactor} value={layoutOverrides?.sizeFactor} min={0.5} step={0.1} onChange={(v) => setLayout({ sizeFactor: v })} />
          <FineNum label={STRINGS.style.layoutHostSize} value={layoutOverrides?.hostSize} min={0} onChange={(v) => setLayout({ hostSize: v })} />
          <FineNum label={STRINGS.style.layoutGuestSize} value={layoutOverrides?.guestSize} min={0} onChange={(v) => setLayout({ guestSize: v })} />
          <FineNum label={STRINGS.style.layoutCenterY} value={layoutOverrides?.centerYRatio} min={0} max={2} step={0.01} onChange={(v) => setLayout({ centerYRatio: v })} />
          <FineNum label={STRINGS.style.layoutCenterX} value={layoutOverrides?.centerXRatio} min={0} max={1} step={0.01} onChange={(v) => setLayout({ centerXRatio: v })} />
          <FineNum label={STRINGS.style.layoutHostY} value={layoutOverrides?.hostYRatio} min={0} max={2} step={0.01} onChange={(v) => setLayout({ hostYRatio: v })} />
          <FineNum label={STRINGS.style.layoutGuestY} value={layoutOverrides?.guestYRatio} min={0} max={2} step={0.01} onChange={(v) => setLayout({ guestYRatio: v })} />
          <FineNum label={STRINGS.style.layoutArcCenterY} value={layoutOverrides?.arcCenterY} min={0} max={3} step={0.01} onChange={(v) => setLayout({ arcCenterY: v })} />
          <FineNum label={STRINGS.style.layoutArcRadiusX} value={layoutOverrides?.arcRadiusX} min={0} step={0.01} onChange={(v) => setLayout({ arcRadiusX: v })} />
          <FineNum label={STRINGS.style.layoutArcRadiusY} value={layoutOverrides?.arcRadiusY} min={0} step={0.01} onChange={(v) => setLayout({ arcRadiusY: v })} />
        </div>
      </Field>

      <Field label={STRINGS.style.highlightTitle}>
        <PresetPicker
          presets={HIGHLIGHT_PRESETS}
          onSelect={(id) => {
            const p = HIGHLIGHT_PRESETS.find((x) => x.id === id);
            if (p) applyHighlightPreset(p);
          }}
        />
      </Field>

      <Field label={STRINGS.style.highlightFineTitle} hint={STRINGS.style.highlightFineHint}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: `${tokens.space[3]}px ${tokens.space[4]}px` }}>
          <FineNum label={STRINGS.style.highlightInactiveScale} value={highlightOverrides?.inactiveScale} min={0} max={2} step={0.05} onChange={(v) => setHighlight({ inactiveScale: v })} />
          <FineNum label={STRINGS.style.highlightInactiveBrightness} value={highlightOverrides?.inactiveBrightness} min={0} max={2} step={0.05} onChange={(v) => setHighlight({ inactiveBrightness: v })} />
          <FineNum label={STRINGS.style.highlightInactiveSaturation} value={highlightOverrides?.inactiveSaturation} min={0} max={2} step={0.05} onChange={(v) => setHighlight({ inactiveSaturation: v })} />
          <FineNum label={STRINGS.style.highlightInactiveOpacity} value={highlightOverrides?.inactiveOpacity} min={0} max={1} step={0.05} onChange={(v) => setHighlight({ inactiveOpacity: v })} />
          <FineNum label={STRINGS.style.highlightInactiveGrayscale} value={highlightOverrides?.inactiveGrayscale} min={0} max={1} step={0.05} onChange={(v) => setHighlight({ inactiveGrayscale: v })} />
          <FineNum label={STRINGS.style.highlightGlowBlur} value={highlightOverrides?.glowBlur} min={0} onChange={(v) => setHighlight({ glowBlur: v })} />
          <FineNum label={STRINGS.style.highlightGlowSpread} value={highlightOverrides?.glowSpread} min={0} onChange={(v) => setHighlight({ glowSpread: v })} />
          <FineNum label={STRINGS.style.highlightRingWidth} value={highlightOverrides?.ringWidth} min={0} onChange={(v) => setHighlight({ ringWidth: v })} />
          <FineNum label={STRINGS.style.highlightTransition} value={highlightOverrides?.transitionSeconds} min={0} step={0.05} onChange={(v) => setHighlight({ transitionSeconds: v })} />
        </div>
      </Field>
      <Field label={STRINGS.style.captionTitle}>
        <PresetPicker
          presets={CAPTION_PRESETS}
          onSelect={(id) => {
            const p = CAPTION_PRESETS.find((x) => x.id === id);
            if (p) applyCaptionPreset(p);
          }}
        />
      </Field>

      <Field label={STRINGS.style.captionFineTitle} hint={STRINGS.style.captionFineHint}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: `${tokens.space[3]}px ${tokens.space[4]}px`, marginBottom: tokens.space[3] }}>
          <FineNum label={STRINGS.style.captionFontSize} value={captionOverrides?.fontSize} min={8} onChange={(v) => setCap({ fontSize: v })} />
          <FineNum label={STRINGS.style.captionFontWeight} value={captionOverrides?.fontWeight} min={100} max={900} step={100} onChange={(v) => setCap({ fontWeight: v })} />
          <FineNum label={STRINGS.style.captionLineHeight} value={captionOverrides?.lineHeight} min={0.5} step={0.05} onChange={(v) => setCap({ lineHeight: v })} />
          <FineNum label={STRINGS.style.captionBottom} value={captionOverrides?.bottom} min={0} onChange={(v) => setCap({ bottom: v })} />
          <FineNum label={STRINGS.style.captionMarginX} value={captionOverrides?.marginX} min={0} max={0.5} step={0.01} onChange={(v) => setCap({ marginX: v })} />
          <FineNum label={STRINGS.style.captionRadius} value={captionOverrides?.borderRadius} min={0} onChange={(v) => setCap({ borderRadius: v })} />
          <FineNum label={STRINGS.style.nameFontSize} value={captionOverrides?.nameFontSize} min={8} onChange={(v) => setCap({ nameFontSize: v })} />
          <FineNum label={STRINGS.style.nameBoxWidth} value={captionOverrides?.nameBoxWidth} min={0} onChange={(v) => setCap({ nameBoxWidth: v })} />
          <FineNum label={STRINGS.style.boxHeight} value={captionOverrides?.boxHeight} min={0} onChange={(v) => setCap({ boxHeight: v })} />
          <FineNum label={STRINGS.style.enterSeconds} value={captionOverrides?.enterSeconds} min={0} step={0.05} onChange={(v) => setCap({ enterSeconds: v })} />
          <FineNum label={STRINGS.style.leaveSeconds} value={captionOverrides?.leaveSeconds} min={0} step={0.05} onChange={(v) => setCap({ leaveSeconds: v })} />
          <FineStr label={STRINGS.style.captionPadding} value={captionOverrides?.padding} onChange={(v) => setCap({ padding: v })} />
        </div>
        <div style={{ marginBottom: tokens.space[3] }}>
          <div style={{ fontSize: tokens.text.xs, color: tokens.color.inkMute, marginBottom: 2 }}>{STRINGS.style.captionTextColor}</div>
          <ColorInput value={captionOverrides?.textColor ?? "#ffffff"} onChange={(v) => setCap({ textColor: v })} />
        </div>
      </Field>

      <Field label={STRINGS.style.backgroundTitle}>
        <Segmented
          value={config.style.background.type}
          onChange={(v) => updateBg({ type: v as EpisodeConfig["style"]["background"]["type"] })}
          options={STRINGS.style.backgroundTypes}
        />
        <div style={{ marginTop: tokens.space[3] }}>
          {config.style.background.type === "solid" && (
            <Field label={STRINGS.style.color}>
              <ColorInput value={config.style.background.color ?? "#f6f4ee"} onChange={(v) => updateBg({ color: v })} />
            </Field>
          )}
          {config.style.background.type === "gradient" && (
            <>
              <Field label={STRINGS.style.colorFrom}><ColorInput value={config.style.background.colorFrom ?? "#1a1d24"} onChange={(v) => updateBg({ colorFrom: v })} /></Field>
              <Field label={STRINGS.style.colorTo}><ColorInput value={config.style.background.colorTo ?? "#2a2233"} onChange={(v) => updateBg({ colorTo: v })} /></Field>
              <Field label={STRINGS.style.angle}><input type="number" value={config.style.background.angle ?? 180} onChange={(e) => updateBg({ angle: +e.target.value })} style={inputBaseStyle()} /></Field>
            </>
          )}
          {config.style.background.type === "image" && (
            <>
              <Field label={STRINGS.style.image}><input type="text" value={config.style.background.image ?? ""} onChange={(e) => updateBg({ image: e.target.value })} style={inputBaseStyle()} /></Field>
              <Field label={STRINGS.style.blur}><input type="number" value={config.style.background.blur ?? 0} onChange={(e) => updateBg({ blur: +e.target.value })} style={inputBaseStyle()} /></Field>
              <Field label={STRINGS.style.dim}><input type="number" min={0} max={1} step={0.05} value={config.style.background.dim ?? 0.4} onChange={(e) => updateBg({ dim: +e.target.value })} style={inputBaseStyle()} /></Field>
            </>
          )}
          {config.style.background.type === "noise" && (
            <Field label={STRINGS.style.noiseScale}><input type="number" value={config.style.background.noiseScale ?? 60} onChange={(e) => updateBg({ noiseScale: +e.target.value })} style={inputBaseStyle()} /></Field>
          )}
        </div>
      </Field>

      <Field label={STRINGS.style.waveformTitle}>
        <BoolField label={STRINGS.style.waveformEnabled} value={config.style.waveform.enabled} onChange={(v) => updateWave({ enabled: v })} />
        <div style={{ marginTop: tokens.space[3] }}>
          <Field label={STRINGS.style.waveformPosition}>
            <Segmented value={config.style.waveform.position} onChange={(v) => updateWave({ position: v as EpisodeConfig["style"]["waveform"]["position"] })} options={STRINGS.style.waveformPositions} />
          </Field>
          <Field label={STRINGS.style.waveformHeight}><input type="number" min={0} max={200} value={config.style.waveform.height} onChange={(e) => updateWave({ height: +e.target.value })} style={inputBaseStyle()} /></Field>
          <Field label={STRINGS.style.waveformColor}><ColorInput value={config.style.waveform.color} onChange={(v) => updateWave({ color: v })} /></Field>
        </div>
      </Field>
    </div>
  );
};

const PresetPicker: React.FC<{
  presets: { id: string; label: string; desc: string }[];
  onSelect: (id: string) => void;
}> = ({ presets, onSelect }) => (
  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[2] }}>
    {presets.map((p) => (
      <button
        key={p.id}
        onClick={() => onSelect(p.id)}
        style={{
          textAlign: "left",
          background: tokens.color.paperRaised,
          border: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`,
          borderRadius: 0,
          padding: tokens.space[3],
          cursor: "pointer",
          fontFamily: tokens.font.body,
          transition: "background .12s, border-color .12s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = tokens.color.paperSunken;
          e.currentTarget.style.borderColor = tokens.color.accent;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = tokens.color.paperRaised;
          e.currentTarget.style.borderColor = tokens.color.ruleSoft;
        }}
      >
        <div style={{ fontFamily: tokens.font.display, fontSize: tokens.text.base, fontWeight: 700, marginBottom: 2 }}>{p.label}</div>
        <div style={{ fontSize: tokens.text.xs, color: tokens.color.inkMute, lineHeight: 1.4 }}>{p.desc}</div>
      </button>
    ))}
  </div>
);

const Segmented: React.FC<{ value: string; onChange: (v: string) => void; options: readonly { value: string; label: string; desc?: string }[] }> = ({ value, onChange, options }) => (
  <div style={{ display: "grid", gridTemplateColumns: `repeat(${options.length}, 1fr)`, gap: 0, border: `${tokens.rule.body} solid ${tokens.color.ink}` }}>
    {options.map((o, i) => {
      const active = o.value === value;
      return (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          style={{
            background: active ? tokens.color.ink : "transparent",
            color: active ? tokens.color.paper : tokens.color.ink,
            border: "none",
            borderRight: i < options.length - 1 ? `${tokens.rule.body} solid ${tokens.color.ink}` : "none",
            padding: `${tokens.space[2]}px ${tokens.space[2]}px`,
            cursor: "pointer",
            textAlign: "left",
            fontFamily: tokens.font.body,
            transition: "background .12s",
          }}
        >
          <div style={{ fontFamily: tokens.font.display, fontSize: tokens.text.base, fontWeight: active ? 700 : 500 }}>{o.label}</div>
          {o.desc && <div style={{ fontSize: tokens.text.xs, opacity: 0.8, marginTop: 2 }}>{o.desc}</div>}
        </button>
      );
    })}
  </div>
);

const eyebrowStyle = (): React.CSSProperties => ({
  margin: `0 0 ${tokens.space[3]}px`,
  fontSize: tokens.text.xs,
  color: tokens.color.inkSoft,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
  fontWeight: 600,
  fontFamily: tokens.font.body,
});

const PRESET_STYLES: Record<string, EpisodeConfig["style"]> = {
  default: {
    layout: "horizontal",
    highlight: "scaleBrightness",
    caption: "bar",
    background: { type: "gradient", colorFrom: "#1a1d24", colorTo: "#2a2233", angle: 180 },
    waveform: { enabled: true, position: "aboveCaption", height: 60, color: "#ffffff" },
  },
  warm: {
    layout: "horizontal",
    highlight: "glowDimOthers",
    caption: "named",
    background: { type: "gradient", colorFrom: "#3a1f1a", colorTo: "#5a2c1a", angle: 180 },
    waveform: { enabled: true, position: "underAvatar", height: 80, color: "#ffb380" },
  },
  fresh: {
    layout: "arc",
    highlight: "scaleBrightness",
    caption: "bar",
    background: { type: "gradient", colorFrom: "#0a2a3a", colorTo: "#1a4a5a", angle: 200 },
    waveform: { enabled: false, position: "off", height: 50, color: "#7fe3dc" },
  },
  broadcast: {
    layout: "hostWithGuests",
    highlight: "glowDimOthers",
    caption: "galgame",
    background: { type: "solid", color: "#000000" },
    waveform: { enabled: false, position: "off", height: 50, color: "#ffffff" },
  },
  editorial: {
    layout: "horizontal",
    highlight: "scaleBrightness",
    caption: "named",
    background: { type: "solid", color: "#f6f4ee" },
    waveform: { enabled: false, position: "off", height: 50, color: "#1a1815" },
  },
  terminal: {
    layout: "vertical",
    highlight: "scaleBrightness",
    caption: "galgame",
    background: { type: "solid", color: "#0a0e0a" },
    waveform: { enabled: false, position: "off", height: 40, color: "#3ecf8e" },
  },
  pop: {
    layout: "horizontal",
    highlight: "scaleBrightness",
    caption: "bar",
    background: { type: "solid", color: "#f4f0e8" },
    waveform: { enabled: true, position: "underAvatar", height: 50, color: "#ff6b9d" },
  },
  lofi: {
    layout: "vertical",
    highlight: "scaleBrightness",
    caption: "named",
    background: { type: "noise", color: "#1a1815", noiseScale: 40 },
    waveform: { enabled: true, position: "aboveCaption", height: 50, color: "#f4f0e8" },
  },
};
