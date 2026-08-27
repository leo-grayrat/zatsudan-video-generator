import React, { useRef, useState, useEffect } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import { Episode } from "../compositions/Episode";
import { tokens } from "./tokens";
import { STRINGS } from "./i18n";
import { Button, Field, ColorInput, NumberInput, Select, SegmentedControl, EmptyState, PRESETS } from "./ui";
import { DEFAULT_CONFIG } from "./state";
import { loadExample } from "./exampleLoader";
import { importSubtitleFile } from "./subtitleImport";
import type { EpisodeConfig, Cue } from "../types";

type Props = {
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
  onToast: (m: string, t?: "success" | "error" | "info") => void;
  onShowWizard: () => void;
};

export const Workbench: React.FC<Props> = ({ config, onChange, onToast, onShowWizard }) => {
  const [tab, setTab] = useState<"project" | "style">("project");
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const playerRef = useRef<PlayerRef>(null);

  const fps = config.meta.fps;
  const totalFrames = useDurationFrames(config);
  const duration = totalFrames / fps;

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const f = playerRef.current?.getCurrentFrame() ?? 0;
      setCurrentTime(f / fps);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [fps]);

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
    const onJump = (e: Event) => {
      const ce = e as CustomEvent<number>;
      const frame = Math.round(ce.detail * fps);
      playerRef.current?.seekTo(frame);
      playerRef.current?.play();
    };
    window.addEventListener("episodeJumpTo", onJump);
    return () => window.removeEventListener("episodeJumpTo", onJump);
  }, [fps]);

  const togglePlay = () => {
    if (playing) playerRef.current?.pause();
    else playerRef.current?.play();
  };

  const seekTo = (sec: number) => {
    playerRef.current?.seekTo(Math.round(sec * fps));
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
    if (!window.confirm("恢复默认会清空当前所有内容，确定继续？")) return;
    onChange(DEFAULT_CONFIG);
    onToast(STRINGS.toast.reset, "info");
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "240px 1fr 360px", height: "100%" }}>
      {/* 左：项目树 */}
      <ProjectTree config={config} onChange={onChange} onToast={onToast} activeTab={tab} setTab={setTab} />

      {/* 中：预览 + 时间轴 */}
      <div style={{ display: "flex", flexDirection: "column", background: tokens.bg.base, overflow: "hidden" }}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: tokens.space[5], overflow: "hidden" }}>
          <div
            style={{
              aspectRatio: `${config.meta.width} / ${config.meta.height}`,
              width: "auto",
              height: "auto",
              maxWidth: "100%",
              maxHeight: "100%",
              borderRadius: tokens.radius.md,
              overflow: "hidden",
              boxShadow: tokens.shadow.md,
              position: "relative",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                transform: "scale(min(1, calc(100vw / 1920)))",
                transformOrigin: "top left",
              }}
            >
              <Player
                ref={playerRef}
                component={Episode as any}
                durationInFrames={totalFrames}
                fps={fps}
                compositionWidth={config.meta.width}
                compositionHeight={config.meta.height}
                style={{ width: config.meta.width, height: config.meta.height }}
                controls={false}
                loop
                showVolumeControls={false}
                initiallyMuted={muted}
                inputProps={{ ...config }}
                clickToPlay={false}
                spaceKeyToPlayOrPause={false}
              />
            </div>
          </div>
        </div>

        {/* 底部：自定义控制条 + 时间轴 */}
        <CustomPlayerBar
          config={config}
          playing={playing}
          muted={muted}
          currentTime={currentTime}
          duration={duration}
          onTogglePlay={togglePlay}
          onSeek={seekTo}
          onMute={() => {
            setMuted((m) => !m);
          }}
          onRestart={() => {
            playerRef.current?.seekTo(0);
            playerRef.current?.play();
          }}
        />
      </div>

      {/* 右：风格/项目编辑 */}
      <div style={{ borderLeft: `1px solid ${tokens.border.subtle}`, background: tokens.bg.raised, display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", borderBottom: `1px solid ${tokens.border.subtle}` }}>
          <TabButton active={tab === "project"} onClick={() => setTab("project")}>
            📋 项目
          </TabButton>
          <TabButton active={tab === "style"} onClick={() => setTab("style")}>
            🎨 风格
          </TabButton>
        </div>
        <div style={{ flex: 1, overflow: "auto", padding: tokens.space[4] }}>
          {tab === "project" ? (
            <ProjectEditor config={config} onChange={onChange} onToast={onToast} onShowWizard={onShowWizard} onImport={onImport} onExport={onExport} onLoadExample={onLoadExample} onReset={onReset} />
          ) : (
            <StyleEditor config={config} onChange={onChange} />
          )}
        </div>
      </div>
    </div>
  );
};

// ====== 左边项目树 ======

const ProjectTree: React.FC<{
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
  onToast: (m: string, t?: "success" | "error" | "info") => void;
  activeTab: "project" | "style";
  setTab: (t: "project" | "style") => void;
}> = ({ config, onToast, activeTab, setTab }) => {
  return (
    <div style={{ background: tokens.bg.raised, borderRight: `1px solid ${tokens.border.subtle}`, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      <div style={{ padding: tokens.space[4], borderBottom: `1px solid ${tokens.border.subtle}` }}>
        <div style={{ fontSize: 11, color: tokens.fg.muted, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>
          {STRINGS.workbench.leftPanel.title}
        </div>
        <div style={{ color: tokens.fg.primary, fontSize: 14, fontWeight: 600, lineHeight: 1.4 }}>{config.meta.title || "未命名节目"}</div>
        <div style={{ color: tokens.fg.muted, fontSize: 11, marginTop: 4 }}>
          第 {config.meta.episodeNo} 期 · {config.meta.width}×{config.meta.height} @ {config.meta.fps}fps
        </div>
      </div>
      <div style={{ flex: 1, overflow: "auto", padding: `${tokens.space[2]}px 0` }}>
        <TreeItem icon="📋" label={STRINGS.workbench.leftPanel.meta} count={1} active={false} onClick={() => setTab("project")} />
        <TreeItem icon="👥" label={STRINGS.workbench.leftPanel.speakers} count={config.speakers.length} active={false} onClick={() => setTab("project")} />
        <TreeItem icon="🎙️" label={STRINGS.workbench.leftPanel.tracks} count={config.tracks.length} active={false} onClick={() => setTab("project")} />
        <TreeItem icon="💬" label={STRINGS.workbench.leftPanel.cues} count={config.cues.length} active={false} onClick={() => setTab("project")} />
        <TreeItem icon="🎨" label={STRINGS.workbench.leftPanel.style} active={activeTab === "style"} onClick={() => setTab("style")} />
      </div>
      <div style={{ padding: tokens.space[3], borderTop: `1px solid ${tokens.border.subtle}`, fontSize: 11, color: tokens.fg.muted, lineHeight: 1.6 }}>
        💡 改任意字段都会自动保存
        <br />
        按 <kbd style={{ background: tokens.bg.sunken, padding: "1px 4px", borderRadius: 3 }}>Ctrl+Z</kbd> 撤销
      </div>
    </div>
  );
};

const TreeItem: React.FC<{ icon: string; label: string; count?: number; active: boolean; onClick: () => void }> = ({
  icon,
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
      background: active ? tokens.fg.accentSoft : "transparent",
      border: "none",
      color: active ? tokens.fg.primary : tokens.fg.secondary,
      padding: `${tokens.space[2]}px ${tokens.space[4]}px`,
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      gap: 10,
      fontSize: 13,
      fontFamily: tokens.font.body,
      borderLeft: `3px solid ${active ? tokens.fg.accent : "transparent"}`,
    }}
  >
    <span style={{ fontSize: 16 }}>{icon}</span>
    <span style={{ flex: 1 }}>{label}</span>
    {typeof count === "number" && (
      <span
        style={{
          fontSize: 11,
          color: active ? tokens.fg.primary : tokens.fg.muted,
          background: tokens.bg.sunken,
          padding: "1px 6px",
          borderRadius: 9999,
        }}
      >
        {count}
      </span>
    )}
  </button>
);

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    style={{
      flex: 1,
      background: "transparent",
      border: "none",
      borderBottom: `2px solid ${active ? tokens.fg.accent : "transparent"}`,
      color: active ? tokens.fg.primary : tokens.fg.secondary,
      padding: `${tokens.space[3]}px 0`,
      cursor: "pointer",
      fontFamily: tokens.font.body,
      fontSize: 13,
      fontWeight: active ? 600 : 500,
    }}
  >
    {children}
  </button>
);

// ====== 自定义中文控制条 + 时间轴 ======

const CustomPlayerBar: React.FC<{
  config: EpisodeConfig;
  playing: boolean;
  muted: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onSeek: (sec: number) => void;
  onMute: () => void;
  onRestart: () => void;
}> = ({ config, playing, muted, currentTime, duration, onTogglePlay, onSeek, onMute, onRestart }) => {
  const sortedCues = [...config.cues].sort((a, b) => a.start - b.start);
  return (
    <div style={{ background: tokens.bg.raised, borderTop: `1px solid ${tokens.border.subtle}` }}>
      {/* 时间轴 */}
      <div style={{ padding: `${tokens.space[3]}px ${tokens.space[4]}px ${tokens.space[1]}px` }}>
        <div style={{ fontSize: 11, color: tokens.fg.muted, marginBottom: 6, fontWeight: 600, letterSpacing: "0.05em" }}>
          {STRINGS.workbench.timeline.title}
        </div>
        {sortedCues.length === 0 ? (
          <div style={{ color: tokens.fg.muted, fontSize: 12, padding: "12px 0", textAlign: "center" }}>
            {STRINGS.workbench.timeline.empty}
          </div>
        ) : (
          <Timeline config={config} currentTime={currentTime} duration={duration} onSeek={onSeek} />
        )}
      </div>
      {/* 控制条 */}
      <div
        style={{
          height: 56,
          padding: `0 ${tokens.space[4]}px`,
          display: "flex",
          alignItems: "center",
          gap: tokens.space[2],
          borderTop: `1px solid ${tokens.border.subtle}`,
        }}
      >
        <Button variant="ghost" onClick={onRestart} title={STRINGS.workbench.player.restart}>
          ⏮
        </Button>
        <Button variant="primary" onClick={onTogglePlay}>
          {playing ? `⏸ ${STRINGS.workbench.player.pause}` : `▶ ${STRINGS.workbench.player.play}`}
        </Button>
        <Button variant="ghost" onClick={onMute}>
          {muted ? `🔇 ${STRINGS.workbench.player.unmute}` : `🔊 ${STRINGS.workbench.player.mute}`}
        </Button>
        <div style={{ flex: 1 }} />
        <div style={{ fontFamily: tokens.font.mono, fontSize: 12, color: tokens.fg.secondary }}>
          {fmtTime(currentTime)} / {fmtTime(duration)}
        </div>
      </div>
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
  const speakerColor = (id: string) => config.speakers.find((s) => s.id === id)?.color ?? tokens.fg.muted;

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
        height: 36,
        background: tokens.bg.sunken,
        borderRadius: tokens.radius.sm,
        overflow: "hidden",
        cursor: "pointer",
      }}
    >
      {sortedCues.map((c, i) => {
        const left = (c.start / total) * 100;
        const width = ((c.end - c.start) / total) * 100;
        return (
          <div
            key={i}
            title={`${fmtTime(c.start)} - ${fmtTime(c.end)}  ${c.text}`}
            style={{
              position: "absolute",
              left: `${left}%`,
              width: `${width}%`,
              top: 0,
              bottom: 0,
              background: speakerColor(c.speakerId),
              opacity: 0.7,
              borderRight: "1px solid rgba(0,0,0,0.3)",
              fontSize: 10,
              color: "#fff",
              padding: "2px 4px",
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
            }}
          >
            {c.text}
          </div>
        );
      })}
      {/* 播放头 */}
      <div
        style={{
          position: "absolute",
          left: `${(currentTime / total) * 100}%`,
          top: 0,
          bottom: 0,
          width: 2,
          background: "#fff",
          boxShadow: "0 0 4px rgba(255,255,255,0.8)",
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

function useDurationFrames(config: EpisodeConfig): number {
  const max = config.cues.reduce((m, c) => Math.max(m, c.end), 0);
  return Math.max(1, Math.round((max + 1) * config.meta.fps));
}

// ====== 项目编辑（右侧） ======

const ProjectEditor: React.FC<{
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
  onToast: (m: string, t?: "success" | "error" | "info") => void;
  onShowWizard: () => void;
  onImport: (f: File) => void;
  onExport: () => void;
  onLoadExample: () => void;
  onReset: () => void;
}> = ({ config, onChange, onShowWizard, onImport, onExport, onLoadExample, onReset }) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const subtitleRef = useRef<HTMLInputElement>(null);
  const [section, setSection] = useState<"meta" | "speakers" | "tracks" | "cues">("meta");

  return (
    <div>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: tokens.space[3] }}>
        <Button variant="secondary" onClick={onShowWizard}>
          走引导
        </Button>
        <Button variant="secondary" onClick={onLoadExample}>
          载入示例
        </Button>
        <Button variant="secondary" onClick={() => fileRef.current?.click()}>
          导入 JSON
        </Button>
        <Button variant="primary" onClick={onExport}>
          导出 JSON
        </Button>
        <Button variant="danger" onClick={onReset}>
          恢复默认
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onImport(f);
            e.target.value = "";
          }}
        />
      </div>

      <div style={{ display: "flex", gap: 4, marginBottom: tokens.space[3], flexWrap: "wrap" }}>
        <SmallTab active={section === "meta"} onClick={() => setSection("meta")}>
          节目
        </SmallTab>
        <SmallTab active={section === "speakers"} onClick={() => setSection("speakers")}>
          说话人
        </SmallTab>
        <SmallTab active={section === "tracks"} onClick={() => setSection("tracks")}>
          音轨
        </SmallTab>
        <SmallTab active={section === "cues"} onClick={() => setSection("cues")}>
          台词
        </SmallTab>
      </div>

      {section === "meta" && <MetaEditor config={config} onChange={onChange} />}
      {section === "speakers" && <SpeakersEditor config={config} onChange={onChange} />}
      {section === "tracks" && <TracksEditor config={config} onChange={onChange} />}
      {section === "cues" && <CuesEditor config={config} onChange={onChange} subtitleRef={subtitleRef} />}
    </div>
  );
};

const SmallTab: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    style={{
      background: active ? tokens.fg.accent : tokens.bg.sunken,
      color: active ? "#fff" : tokens.fg.secondary,
      border: `1px solid ${active ? tokens.fg.accent : tokens.border.subtle}`,
      borderRadius: tokens.radius.sm,
      padding: "4px 12px",
      cursor: "pointer",
      fontFamily: tokens.font.body,
      fontSize: 12,
      fontWeight: active ? 600 : 500,
    }}
  >
    {children}
  </button>
);

const MetaEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => (
  <div>
    <Field label={STRINGS.meta.title}>
      <input
        type="text"
        value={config.meta.title}
        onChange={(e) => onChange({ ...config, meta: { ...config.meta, title: e.target.value } })}
      />
    </Field>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[3] }}>
      <Field label={STRINGS.meta.episodeNo}>
        <NumberInput value={config.meta.episodeNo} onChange={(v) => onChange({ ...config, meta: { ...config.meta, episodeNo: v } })} min={1} />
      </Field>
      <Field label={STRINGS.meta.date}>
        <input
          type="text"
          value={config.meta.date}
          onChange={(e) => onChange({ ...config, meta: { ...config.meta, date: e.target.value } })}
        />
      </Field>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: tokens.space[3] }}>
      <Field label={STRINGS.meta.fps}>
        <Select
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

const SpeakersEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const add = () => {
    const idx = config.speakers.length + 1;
    const colors = ["#7c6cff", "#3ecf8e", "#f5a623", "#ff6b6b", "#4ecdc4", "#ff8a5b"];
    onChange({
      ...config,
      speakers: [...config.speakers, { id: `speaker${idx}`, name: `说话人 ${idx}`, color: colors[(idx - 1) % colors.length]!, avatar: "" }],
    });
  };
  const update = (i: number, patch: Partial<typeof config.speakers[number]>) =>
    onChange({ ...config, speakers: config.speakers.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const remove = (i: number) => onChange({ ...config, speakers: config.speakers.filter((_, j) => j !== i) });

  if (config.speakers.length === 0) {
    return <EmptyState icon="👥" message={STRINGS.speakers.empty} cta={{ label: STRINGS.speakers.add, onClick: add }} />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[3] }}>
      {config.speakers.map((s, i) => (
        <div
          key={i}
          style={{
            background: tokens.bg.sunken,
            border: `1px solid ${tokens.border.subtle}`,
            borderLeft: `3px solid ${s.color}`,
            borderRadius: tokens.radius.md,
            padding: tokens.space[3],
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 9999,
                background: s.color,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {s.name?.slice(0, 1) || "?"}
            </div>
            <strong style={{ color: tokens.fg.primary, fontSize: 13, flex: 1 }}>{s.name || "未命名"}</strong>
            <Button variant="danger" onClick={() => remove(i)} style={{ padding: "2px 8px", fontSize: 11 }}>
              删除
            </Button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <Field label={STRINGS.speakers.name}>
              <input type="text" value={s.name} onChange={(e) => update(i, { name: e.target.value })} />
            </Field>
            <Field label={STRINGS.speakers.id}>
              <input type="text" value={s.id} onChange={(e) => update(i, { id: e.target.value.replace(/\s/g, "_") })} />
            </Field>
            <Field label={STRINGS.speakers.color}>
              <ColorInput value={s.color} onChange={(v) => update(i, { color: v })} />
            </Field>
            <Field label={STRINGS.speakers.glowColor}>
              <ColorInput value={s.glowColor ?? ""} onChange={(v) => update(i, { glowColor: v || undefined })} />
            </Field>
            <Field label={STRINGS.speakers.avatar} hint="public 相对路径">
              <input type="text" value={s.avatar} onChange={(e) => update(i, { avatar: e.target.value })} />
            </Field>
            <Field label={STRINGS.speakers.fontFamily}>
              <input type="text" value={s.fontFamily ?? ""} onChange={(e) => update(i, { fontFamily: e.target.value })} />
            </Field>
          </div>
        </div>
      ))}
      <Button variant="primary" onClick={add}>
        {STRINGS.speakers.add}
      </Button>
    </div>
  );
};

const TracksEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const add = () => onChange({ ...config, tracks: [...config.tracks, { speakerId: config.speakers[0]?.id ?? "", file: "" }] });
  const update = (i: number, patch: Partial<typeof config.tracks[number]>) =>
    onChange({ ...config, tracks: config.tracks.map((t, j) => (j === i ? { ...t, ...patch } : t)) });
  const remove = (i: number) => onChange({ ...config, tracks: config.tracks.filter((_, j) => j !== i) });

  if (config.tracks.length === 0) {
    return <EmptyState icon="🎙️" message={STRINGS.tracks.empty} cta={{ label: STRINGS.tracks.add, onClick: add }} />;
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[3] }}>
      {config.tracks.map((t, i) => {
        const speaker = config.speakers.find((s) => s.id === t.speakerId);
        return (
          <div
            key={i}
            style={{
              background: tokens.bg.sunken,
              border: `1px solid ${tokens.border.subtle}`,
              borderLeft: `3px solid ${speaker?.color ?? tokens.status.success}`,
              borderRadius: tokens.radius.md,
              padding: tokens.space[3],
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <strong style={{ color: tokens.fg.primary, fontSize: 13 }}>{speaker?.name ?? "未关联"}</strong>
              <Button variant="danger" onClick={() => remove(i)} style={{ padding: "2px 8px", fontSize: 11 }}>
                删除
              </Button>
            </div>
            <Field label={STRINGS.tracks.speakerId}>
              <Select
                value={t.speakerId}
                onChange={(v) => update(i, { speakerId: v })}
                options={config.speakers.map((s) => ({ value: s.id, label: s.name || s.id }))}
              />
            </Field>
            <Field label={STRINGS.tracks.file}>
              <input type="text" value={t.file} onChange={(e) => update(i, { file: e.target.value })} />
            </Field>
            <Field label={STRINGS.tracks.gainDb}>
              <NumberInput value={t.gainDb ?? 0} onChange={(v) => update(i, { gainDb: v })} step={0.5} />
            </Field>
          </div>
        );
      })}
      <Button variant="primary" onClick={add}>
        {STRINGS.tracks.add}
      </Button>
    </div>
  );
};

const CuesEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void; subtitleRef: React.RefObject<HTMLInputElement> }> = ({
  config,
  onChange,
  subtitleRef,
}) => {
  const add = () =>
    onChange({
      ...config,
      cues: [...config.cues, { start: 0, end: 1, speakerId: config.speakers[0]?.id ?? "", text: "" }],
    });
  const update = (i: number, patch: Partial<Cue>) =>
    onChange({ ...config, cues: config.cues.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const remove = (i: number) => onChange({ ...config, cues: config.cues.filter((_, j) => j !== i) });

  if (config.cues.length === 0) {
    return (
      <EmptyState
        icon="💬"
        message={STRINGS.cues.empty}
        cta={{ label: STRINGS.cues.import, onClick: () => subtitleRef.current?.click() }}
      />
    );
  }
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[2] }}>
      {config.cues.map((c, i) => {
        const speaker = config.speakers.find((s) => s.id === c.speakerId);
        return (
          <div
            key={i}
            style={{
              background: tokens.bg.sunken,
              border: `1px solid ${tokens.border.subtle}`,
              borderLeft: `3px solid ${speaker?.color ?? tokens.status.warning}`,
              borderRadius: tokens.radius.sm,
              padding: 8,
            }}
          >
            <div style={{ display: "flex", gap: 6, alignItems: "center", marginBottom: 4 }}>
              <span style={{ fontSize: 10, color: tokens.fg.muted, fontFamily: tokens.font.mono }}>
                #{i + 1} · {c.start.toFixed(1)}s → {c.end.toFixed(1)}s
              </span>
              <div style={{ flex: 1 }} />
              <Button variant="danger" onClick={() => remove(i)} style={{ padding: "1px 6px", fontSize: 10 }}>
                删除
              </Button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "70px 70px 100px", gap: 6, marginBottom: 4 }}>
              <NumberInput value={c.start} onChange={(v) => update(i, { start: v })} min={0} step={0.1} />
              <NumberInput value={c.end} onChange={(v) => update(i, { end: v })} min={0} step={0.1} />
              <Select
                value={c.speakerId}
                onChange={(v) => update(i, { speakerId: v })}
                options={config.speakers.map((s) => ({ value: s.id, label: s.name || s.id }))}
              />
            </div>
            <input type="text" value={c.text} onChange={(e) => update(i, { text: e.target.value })} placeholder="台词内容…" />
          </div>
        );
      })}
      <Button variant="primary" onClick={add}>
        {STRINGS.cues.add}
      </Button>
    </div>
  );
};

// ====== 风格编辑（右侧） ======

const StyleEditor: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const applyPreset = (style: EpisodeConfig["style"]) => onChange({ ...config, style: { ...config.style, ...style } });
  const update = (patch: Partial<EpisodeConfig["style"]>) => onChange({ ...config, style: { ...config.style, ...patch } });
  const updateBg = (patch: Partial<EpisodeConfig["style"]["background"]>) =>
    onChange({ ...config, style: { ...config.style, background: { ...config.style.background, ...patch } } });
  const updateWave = (patch: Partial<EpisodeConfig["style"]["waveform"]>) =>
    onChange({ ...config, style: { ...config.style, waveform: { ...config.style.waveform, ...patch } } });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[5] }}>
      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 13, color: tokens.fg.primary, fontWeight: 600 }}>
          🎨 预设主题
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => applyPreset(p.config.style)}
              style={{
                background: tokens.bg.sunken,
                border: `1px solid ${tokens.border.subtle}`,
                borderRadius: tokens.radius.md,
                padding: 10,
                cursor: "pointer",
                textAlign: "left",
                fontFamily: tokens.font.body,
                color: tokens.fg.primary,
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 600 }}>{p.label}</div>
              <div style={{ fontSize: 10, color: tokens.fg.muted, marginTop: 2, lineHeight: 1.4 }}>{p.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 13, color: tokens.fg.primary, fontWeight: 600 }}>
          {STRINGS.style.layout.title}
        </h3>
        <SegmentedControl
          value={config.style.layout}
          onChange={(v) => update({ layout: v as EpisodeConfig["style"]["layout"] })}
          options={STRINGS.style.layout.options}
        />
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 13, color: tokens.fg.primary, fontWeight: 600 }}>
          {STRINGS.style.highlight.title}
        </h3>
        <SegmentedControl
          value={config.style.highlight}
          onChange={(v) => update({ highlight: v as EpisodeConfig["style"]["highlight"] })}
          options={STRINGS.style.highlight.options}
        />
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 13, color: tokens.fg.primary, fontWeight: 600 }}>
          {STRINGS.style.caption.title}
        </h3>
        <SegmentedControl
          value={config.style.caption}
          onChange={(v) => update({ caption: v as EpisodeConfig["style"]["caption"] })}
          options={STRINGS.style.caption.options}
        />
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 13, color: tokens.fg.primary, fontWeight: 600 }}>
          {STRINGS.style.background.title}
        </h3>
        <SegmentedControl
          value={config.style.background.type}
          onChange={(v) => updateBg({ type: v as EpisodeConfig["style"]["background"]["type"] })}
          options={STRINGS.style.background.types}
        />
        <div style={{ marginTop: tokens.space[3] }}>
          {config.style.background.type === "solid" && (
            <Field label={STRINGS.style.background.color}>
              <ColorInput value={config.style.background.color ?? "#16181f"} onChange={(v) => updateBg({ color: v })} />
            </Field>
          )}
          {config.style.background.type === "gradient" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 80px", gap: 6 }}>
              <Field label={STRINGS.style.background.colorFrom}>
                <ColorInput value={config.style.background.colorFrom ?? "#1a1d24"} onChange={(v) => updateBg({ colorFrom: v })} />
              </Field>
              <Field label={STRINGS.style.background.colorTo}>
                <ColorInput value={config.style.background.colorTo ?? "#2a2233"} onChange={(v) => updateBg({ colorTo: v })} />
              </Field>
              <Field label={STRINGS.style.background.angle}>
                <NumberInput value={config.style.background.angle ?? 180} onChange={(v) => updateBg({ angle: v })} />
              </Field>
            </div>
          )}
          {config.style.background.type === "image" && (
            <>
              <Field label={STRINGS.style.background.image}>
                <input
                  type="text"
                  value={config.style.background.image ?? ""}
                  onChange={(e) => updateBg({ image: e.target.value })}
                />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                <Field label={STRINGS.style.background.blur}>
                  <NumberInput value={config.style.background.blur ?? 0} onChange={(v) => updateBg({ blur: v })} />
                </Field>
                <Field label={STRINGS.style.background.dim}>
                  <NumberInput
                    value={config.style.background.dim ?? 0.4}
                    onChange={(v) => updateBg({ dim: v })}
                    min={0}
                    max={1}
                    step={0.05}
                  />
                </Field>
              </div>
            </>
          )}
          {config.style.background.type === "noise" && (
            <Field label={STRINGS.style.background.noiseScale}>
              <NumberInput value={config.style.background.noiseScale ?? 60} onChange={(v) => updateBg({ noiseScale: v })} />
            </Field>
          )}
        </div>
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 13, color: tokens.fg.primary, fontWeight: 600 }}>
          {STRINGS.style.waveform.title}
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 80px", gap: 6 }}>
          <Field label={STRINGS.style.waveform.position}>
            <Select
              value={config.style.waveform.position}
              onChange={(v) => updateWave({ position: v as EpisodeConfig["style"]["waveform"]["position"] })}
              options={STRINGS.style.waveform.positions}
            />
          </Field>
          <Field label={STRINGS.style.waveform.height}>
            <NumberInput value={config.style.waveform.height} onChange={(v) => updateWave({ height: v })} min={0} max={200} />
          </Field>
        </div>
        <Field label={STRINGS.style.waveform.color}>
          <ColorInput value={config.style.waveform.color} onChange={(v) => updateWave({ color: v })} />
        </Field>
        <label style={{ display: "flex", alignItems: "center", gap: 6, color: tokens.fg.primary, fontSize: 12, marginTop: 4 }}>
          <input
            type="checkbox"
            checked={config.style.waveform.enabled}
            onChange={(e) => updateWave({ enabled: e.target.checked })}
            style={{ accentColor: tokens.fg.accent, width: 14, height: 14 }}
          />
          {STRINGS.style.waveform.enabled}
        </label>
      </div>
    </div>
  );
};
