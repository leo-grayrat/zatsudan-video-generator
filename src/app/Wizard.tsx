import React, { useState } from "react";
import { tokens } from "./tokens";
import { STRINGS } from "./i18n";
import { Button, Field, ColorInput, NumberInput, Select, EmptyState, SegmentedControl, PRESETS } from "./ui";
import type { EpisodeConfig, Speaker, Track, Cue } from "../types";
import { loadExample } from "./exampleLoader";
import { importSubtitleFile } from "./subtitleImport";

type Props = {
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
  onComplete: () => void;
  onToast: (message: string, type?: "success" | "error" | "info") => void;
};

export const Wizard: React.FC<Props> = ({ config, onChange, onComplete, onToast }) => {
  const [step, setStep] = useState(0);
  const steps = STRINGS.wizard.steps;
  const total = steps.length;

  const canAdvance = (s: number): boolean => {
    if (s === 0) return true; // 素材步骤
    if (s === 1) return config.speakers.length >= 2;
    if (s === 2) return config.tracks.length >= config.speakers.length;
    if (s === 3) return config.cues.length > 0;
    return true;
  };

  const next = () => {
    if (step < total - 1) setStep(step + 1);
    else onComplete();
  };
  const back = () => setStep(Math.max(0, step - 1));

  return (
    <div style={{ display: "flex", height: "100%", background: tokens.bg.base }}>
      {/* 左侧：进度 + recap */}
      <div
        style={{
          width: 280,
          background: tokens.bg.raised,
          borderRight: `1px solid ${tokens.border.subtle}`,
          padding: tokens.space[5],
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            fontSize: 11,
            color: tokens.fg.accent,
            fontWeight: 600,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            marginBottom: 8,
          }}
        >
          {STRINGS.wizard.badge}
        </div>
        <h1 style={{ margin: 0, fontSize: 18, color: tokens.fg.primary, fontWeight: 700, lineHeight: 1.4 }}>
          {STRINGS.wizard.title}
        </h1>
        <p style={{ color: tokens.fg.secondary, fontSize: 13, lineHeight: 1.6, margin: `${tokens.space[3]}px 0 ${tokens.space[5]}px` }}>
          {STRINGS.wizard.subtitle}
        </p>

        <div style={{ flex: 1, overflow: "auto" }}>
          {steps.map((s, i) => {
            const done = i < step || (i === step && false);
            const active = i === step;
            return (
              <button
                key={i}
                onClick={() => setStep(i)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: active ? tokens.fg.accentSoft : "transparent",
                  border: "none",
                  borderLeft: `3px solid ${active ? tokens.fg.accent : "transparent"}`,
                  color: active ? tokens.fg.primary : done ? tokens.fg.secondary : tokens.fg.muted,
                  padding: `${tokens.space[3]}px ${tokens.space[3]}px`,
                  borderRadius: tokens.radius.sm,
                  cursor: "pointer",
                  fontFamily: tokens.font.body,
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  marginBottom: 4,
                }}
              >
                <div
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 9999,
                    background: done ? tokens.status.success : active ? tokens.fg.accent : tokens.bg.sunken,
                    color: done || active ? "#fff" : tokens.fg.muted,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 12,
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {done ? "✓" : i + 1}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: active ? 600 : 500 }}>{s.title}</div>
                  {active && <div style={{ fontSize: 11, color: tokens.fg.muted, marginTop: 2 }}>{i + 1} / {total}</div>}
                </div>
              </button>
            );
          })}
        </div>

        {/* 摘要 */}
        <div
          style={{
            background: tokens.bg.sunken,
            borderRadius: tokens.radius.md,
            padding: tokens.space[3],
            fontSize: 12,
            color: tokens.fg.secondary,
            lineHeight: 1.7,
            marginTop: tokens.space[3],
          }}
        >
          <div style={{ color: tokens.fg.muted, fontSize: 11, marginBottom: 4 }}>到目前为止</div>
          <div>说话人：<strong style={{ color: tokens.fg.primary }}>{config.speakers.length}</strong></div>
          <div>音轨：<strong style={{ color: tokens.fg.primary }}>{config.tracks.length}</strong></div>
          <div>台词：<strong style={{ color: tokens.fg.primary }}>{config.cues.length}</strong></div>
        </div>
      </div>

      {/* 中间：当前步骤内容 */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ flex: 1, overflow: "auto", padding: tokens.space[8] }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: tokens.space[5] }}>
              <div
                style={{
                  fontSize: 48,
                  width: 72,
                  height: 72,
                  borderRadius: tokens.radius.lg,
                  background: tokens.fg.accentSoft,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {steps[step]!.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, color: tokens.fg.muted, marginBottom: 4 }}>
                  第 {step + 1} 步 / 共 {total} 步
                </div>
                <h2 style={{ margin: 0, color: tokens.fg.primary, fontSize: 24, fontWeight: 700 }}>
                  {steps[step]!.title}
                </h2>
              </div>
            </div>
            <p style={{ color: tokens.fg.secondary, fontSize: 15, lineHeight: 1.7, margin: `0 0 ${tokens.space[2]}px` }}>
              {steps[step]!.body}
            </p>
            <div
              style={{
                background: tokens.bg.sunken,
                border: `1px solid ${tokens.border.subtle}`,
                borderRadius: tokens.radius.sm,
                padding: `${tokens.space[2]}px ${tokens.space[3]}px`,
                fontSize: 12,
                color: tokens.fg.muted,
                fontFamily: tokens.font.mono,
                marginBottom: tokens.space[6],
              }}
            >
              💡 {steps[step]!.hint}
            </div>

            {/* 步骤内容 */}
            {step === 0 && <Step0Meta config={config} onChange={onChange} onLoadExample={() => {
              try {
                const ex = loadExample();
                onChange(ex);
                onToast(STRINGS.toast.exampleLoaded, "success");
              } catch (e) {
                onToast(STRINGS.errors.configInvalid(e instanceof Error ? e.message : String(e)), "error");
              }
            }} />}
            {step === 1 && <Step1Speakers config={config} onChange={onChange} />}
            {step === 2 && <Step2Tracks config={config} onChange={onChange} />}
            {step === 3 && (
              <Step3Cues
                config={config}
                onChange={onChange}
                onToast={onToast}
              />
            )}
            {step === 4 && <Step4Style config={config} onChange={onChange} />}
          </div>
        </div>

        {/* 底部：导航 */}
        <div
          style={{
            height: 72,
            background: tokens.bg.raised,
            borderTop: `1px solid ${tokens.border.subtle}`,
            display: "flex",
            alignItems: "center",
            padding: `0 ${tokens.space[8]}px`,
            gap: tokens.space[3],
            flexShrink: 0,
          }}
        >
          <Button variant="ghost" onClick={() => onComplete()}>
            {STRINGS.wizard.skip}
          </Button>
          <div style={{ flex: 1 }} />
          {step > 0 && (
            <Button variant="secondary" onClick={back}>
              {STRINGS.wizard.back}
            </Button>
          )}
          <Button
            variant="primary"
            onClick={next}
            disabled={!canAdvance(step)}
            title={!canAdvance(step) ? "请先完成这一步" : undefined}
          >
            {step < total - 1 ? STRINGS.wizard.next : STRINGS.wizard.done} →
          </Button>
        </div>
      </div>
    </div>
  );
};

// ============ 各步骤 ============

const Step0Meta: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void; onLoadExample: () => void }> = ({ config, onChange, onLoadExample }) => {
  return (
    <div>
      <Field label={STRINGS.meta.title} required>
        <input
          type="text"
          value={config.meta.title}
          onChange={(e) => onChange({ ...config, meta: { ...config.meta, title: e.target.value } })}
          placeholder="比如：游戏夜话 第 12 期"
        />
      </Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[3] }}>
        <Field label={STRINGS.meta.episodeNo} required>
          <NumberInput
            value={config.meta.episodeNo}
            onChange={(v) => onChange({ ...config, meta: { ...config.meta, episodeNo: v } })}
            min={1}
          />
        </Field>
        <Field label={STRINGS.meta.date}>
          <input
            type="text"
            value={config.meta.date}
            onChange={(e) => onChange({ ...config, meta: { ...config.meta, date: e.target.value } })}
            placeholder="2026-08-27"
          />
        </Field>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: tokens.space[3] }}>
        <Field label={STRINGS.meta.fps}>
          <Select
            value={String(config.meta.fps)}
            onChange={(v) => onChange({ ...config, meta: { ...config.meta, fps: +v } })}
            options={[
              { value: "24", label: "24 fps（电影）" },
              { value: "25", label: "25 fps（PAL）" },
              { value: "30", label: "30 fps（默认）" },
              { value: "60", label: "60 fps（游戏）" },
            ]}
          />
        </Field>
        <Field label={STRINGS.meta.width}>
          <Select
            value={String(config.meta.width)}
            onChange={(v) => onChange({ ...config, meta: { ...config.meta, width: +v } })}
            options={[
              { value: "1280", label: "1280 (720p)" },
              { value: "1920", label: "1920 (1080p)" },
              { value: "2560", label: "2560 (1440p)" },
              { value: "3840", label: "3840 (4K)" },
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

      <div
        style={{
          marginTop: tokens.space[6],
          padding: tokens.space[4],
          background: tokens.fg.accentSoft,
          border: `1px solid ${tokens.fg.accent}`,
          borderRadius: tokens.radius.md,
        }}
      >
        <div style={{ fontSize: 13, color: tokens.fg.primary, fontWeight: 600, marginBottom: 6 }}>
          不想自己填？一键载入示例
        </div>
        <div style={{ fontSize: 12, color: tokens.fg.secondary, marginBottom: 12, lineHeight: 1.6 }}>
          示例里包含 2 位说话人、30 秒对话、已经配好的样式。可以直接渲染看看效果，再回头改。
        </div>
        <Button variant="primary" onClick={onLoadExample}>
          载入示例配置 →
        </Button>
      </div>
    </div>
  );
};

const Step1Speakers: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const add = () => {
    const idx = config.speakers.length + 1;
    const colors = ["#7c6cff", "#3ecf8e", "#f5a623", "#ff6b6b", "#4ecdc4", "#ff8a5b"];
    const next: Speaker = {
      id: `speaker${idx}`,
      name: `说话人 ${idx}`,
      color: colors[(idx - 1) % colors.length]!,
      avatar: "",
    };
    onChange({ ...config, speakers: [...config.speakers, next] });
  };
  const update = (i: number, patch: Partial<Speaker>) => {
    onChange({ ...config, speakers: config.speakers.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  };
  const remove = (i: number) => {
    onChange({ ...config, speakers: config.speakers.filter((_, j) => j !== i) });
  };

  return (
    <div>
      {config.speakers.length === 0 && (
        <EmptyState icon="👥" message={STRINGS.speakers.empty} cta={{ label: STRINGS.speakers.add, onClick: add }} />
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[3] }}>
        {config.speakers.map((s, i) => (
          <div
            key={i}
            style={{
              background: tokens.bg.raised,
              border: `1px solid ${tokens.border.subtle}`,
              borderLeft: `3px solid ${s.color}`,
              borderRadius: tokens.radius.md,
              padding: tokens.space[4],
              display: "flex",
              gap: tokens.space[4],
              alignItems: "flex-start",
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: 9999,
                background: s.color,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 20,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {s.name?.slice(0, 1) || "?"}
            </div>
            <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[3] }}>
              <Field label={STRINGS.speakers.name} required>
                <input
                  type="text"
                  value={s.name}
                  onChange={(e) => update(i, { name: e.target.value })}
                  placeholder="比如：老王"
                />
              </Field>
              <Field label={STRINGS.speakers.id} hint="程序内部用的唯一标识，别用中文">
                <input
                  type="text"
                  value={s.id}
                  onChange={(e) => update(i, { id: e.target.value.replace(/\s/g, "_") })}
                />
              </Field>
              <Field label={STRINGS.speakers.color}>
                <ColorInput value={s.color} onChange={(v) => update(i, { color: v })} />
              </Field>
              <Field label={STRINGS.speakers.avatar} hint="public 下的相对路径">
                <input
                  type="text"
                  value={s.avatar}
                  onChange={(e) => update(i, { avatar: e.target.value })}
                  placeholder="avatars/老王.png"
                />
              </Field>
              <Field label={STRINGS.speakers.glowColor} hint="高亮时头像外圈的光环色">
                <ColorInput value={s.glowColor ?? ""} onChange={(v) => update(i, { glowColor: v })} />
              </Field>
              <Field label={STRINGS.speakers.fontFamily} hint="用系统已安装的字体">
                <input
                  type="text"
                  value={s.fontFamily ?? ""}
                  onChange={(e) => update(i, { fontFamily: e.target.value })}
                  placeholder="PingFang SC"
                />
              </Field>
            </div>
            <Button variant="danger" onClick={() => remove(i)} style={{ padding: "4px 8px", fontSize: 12 }}>
              删除
            </Button>
          </div>
        ))}
      </div>
      {config.speakers.length > 0 && (
        <div style={{ marginTop: tokens.space[4] }}>
          <Button variant="primary" onClick={add}>
            {STRINGS.speakers.add}
          </Button>
        </div>
      )}
    </div>
  );
};

const Step2Tracks: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const add = () => {
    onChange({
      ...config,
      tracks: [...config.tracks, { speakerId: config.speakers[0]?.id ?? "", file: "" }],
    });
  };
  const update = (i: number, patch: Partial<Track>) => {
    onChange({ ...config, tracks: config.tracks.map((t, j) => (j === i ? { ...t, ...patch } : t)) });
  };
  const remove = (i: number) => onChange({ ...config, tracks: config.tracks.filter((_, j) => j !== i) });

  return (
    <div>
      {config.tracks.length === 0 && config.speakers.length > 0 && (
        <EmptyState icon="🎙️" message={STRINGS.tracks.empty} cta={{ label: STRINGS.tracks.add, onClick: add }} />
      )}
      {config.speakers.length === 0 && (
        <EmptyState icon="⚠️" message="请先在第 2 步添加说话人，再来关联音轨。" />
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[3] }}>
        {config.tracks.map((t, i) => {
          const speaker = config.speakers.find((s) => s.id === t.speakerId);
          return (
            <div
              key={i}
              style={{
                background: tokens.bg.raised,
                border: `1px solid ${tokens.border.subtle}`,
                borderLeft: `3px solid ${speaker?.color ?? tokens.status.success}`,
                borderRadius: tokens.radius.md,
                padding: tokens.space[4],
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr 1fr auto",
                gap: tokens.space[3],
                alignItems: "flex-end",
              }}
            >
              <Field label={STRINGS.tracks.speakerId} required>
                <Select
                  value={t.speakerId}
                  onChange={(v) => update(i, { speakerId: v })}
                  options={config.speakers.map((s) => ({ value: s.id, label: s.name || s.id }))}
                />
              </Field>
              <Field label={STRINGS.tracks.file} hint="public 下相对路径">
                <input
                  type="text"
                  value={t.file}
                  onChange={(e) => update(i, { file: e.target.value })}
                  placeholder="audio/老王.wav"
                />
              </Field>
              <Field label={STRINGS.tracks.gainDb} hint="0 为原声">
                <NumberInput
                  value={t.gainDb ?? 0}
                  onChange={(v) => update(i, { gainDb: v })}
                  step={0.5}
                />
              </Field>
              <div style={{ color: tokens.fg.muted, fontSize: 12 }}>
                说话人色：
                <span
                  style={{
                    display: "inline-block",
                    width: 12,
                    height: 12,
                    borderRadius: 3,
                    background: speaker?.color ?? "transparent",
                    marginLeft: 6,
                    verticalAlign: "middle",
                  }}
                />
              </div>
              <Button variant="danger" onClick={() => remove(i)} style={{ padding: "4px 8px", fontSize: 12 }}>
                删除
              </Button>
            </div>
          );
        })}
      </div>
      {config.speakers.length > 0 && (
        <div style={{ marginTop: tokens.space[4] }}>
          <Button variant="primary" onClick={add}>
            {STRINGS.tracks.add}
          </Button>
        </div>
      )}
    </div>
  );
};

const Step3Cues: React.FC<{
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
  onToast: (m: string, t?: "success" | "error" | "info") => void;
}> = ({ config, onChange, onToast }) => {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const add = () => {
    onChange({
      ...config,
      cues: [
        ...config.cues,
        { start: 0, end: 1, speakerId: config.speakers[0]?.id ?? "", text: "" },
      ],
    });
  };
  const update = (i: number, patch: Partial<Cue>) => {
    onChange({ ...config, cues: config.cues.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  };
  const remove = (i: number) => onChange({ ...config, cues: config.cues.filter((_, j) => j !== i) });

  const onFile = async (file: File) => {
    try {
      const cues = await importSubtitleFile(file, config.speakers[0]?.id ?? "speaker1");
      onChange({ ...config, cues: [...config.cues, ...cues] });
      onToast(STRINGS.cues.importedToast(cues.length), "success");
    } catch (e) {
      onToast(STRINGS.toast.subtitleFail(e instanceof Error ? e.message : String(e)), "error");
    }
  };

  return (
    <div>
      <div style={{ display: "flex", gap: tokens.space[2], marginBottom: tokens.space[4] }}>
        <Button variant="primary" onClick={() => fileRef.current?.click()}>
          📂 {STRINGS.cues.import}
        </Button>
        <Button variant="secondary" onClick={add}>
          ✏️ {STRINGS.cues.add}
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".srt,.vtt,.json"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
            e.target.value = "";
          }}
        />
      </div>
      {config.cues.length === 0 && (
        <EmptyState icon="💬" message={STRINGS.cues.empty} />
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[2] }}>
        {config.cues.map((c, i) => {
          const speaker = config.speakers.find((s) => s.id === c.speakerId);
          return (
            <div
              key={i}
              style={{
                background: tokens.bg.raised,
                border: `1px solid ${tokens.border.subtle}`,
                borderLeft: `3px solid ${speaker?.color ?? tokens.status.warning}`,
                borderRadius: tokens.radius.md,
                padding: tokens.space[3],
                display: "grid",
                gridTemplateColumns: "90px 90px 140px 1fr auto",
                gap: tokens.space[2],
                alignItems: "center",
              }}
            >
              <Field label={STRINGS.cues.start}>
                <NumberInput
                  value={c.start}
                  onChange={(v) => update(i, { start: v })}
                  min={0}
                  step={0.1}
                />
              </Field>
              <Field label={STRINGS.cues.end}>
                <NumberInput
                  value={c.end}
                  onChange={(v) => update(i, { end: v })}
                  min={0}
                  step={0.1}
                />
              </Field>
              <Field label={STRINGS.cues.speakerId}>
                <Select
                  value={c.speakerId}
                  onChange={(v) => update(i, { speakerId: v })}
                  options={config.speakers.map((s) => ({ value: s.id, label: s.name || s.id }))}
                />
              </Field>
              <Field label={STRINGS.cues.text}>
                <input
                  type="text"
                  value={c.text}
                  onChange={(e) => update(i, { text: e.target.value })}
                  placeholder="台词内容…"
                />
              </Field>
              <Button variant="danger" onClick={() => remove(i)} style={{ padding: "4px 8px", fontSize: 12 }}>
                删除
              </Button>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: tokens.space[4],
          padding: tokens.space[3],
          background: tokens.bg.sunken,
          borderRadius: tokens.radius.sm,
          fontSize: 12,
          color: tokens.fg.muted,
          lineHeight: 1.6,
        }}
      >
        💡 字幕文件里每行写 <code style={{ background: tokens.bg.raised, padding: "1px 4px", borderRadius: 3 }}>speaker1: 大家好</code> 这种格式，就会自动按说话人分配。
        也支持纯文本（不写说话人），全部归到第一个人。
      </div>
    </div>
  );
};

const Step4Style: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const applyPreset = (presetConfig: EpisodeConfig["style"]) => {
    onChange({ ...config, style: { ...config.style, ...presetConfig } });
  };
  const update = (patch: Partial<EpisodeConfig["style"]>) => {
    onChange({ ...config, style: { ...config.style, ...patch } });
  };
  const updateBg = (patch: Partial<EpisodeConfig["style"]["background"]>) => {
    onChange({ ...config, style: { ...config.style, background: { ...config.style.background, ...patch } } });
  };
  const updateWave = (patch: Partial<EpisodeConfig["style"]["waveform"]>) => {
    onChange({ ...config, style: { ...config.style, waveform: { ...config.style.waveform, ...patch } } });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[6] }}>
      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 14, color: tokens.fg.primary, fontWeight: 600 }}>
          🎨 {STRINGS.style.presets.title}
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: tokens.space[2] }}>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              onClick={() => applyPreset(p.config.style)}
              style={{
                background: tokens.bg.raised,
                border: `1px solid ${tokens.border.subtle}`,
                borderRadius: tokens.radius.md,
                padding: tokens.space[3],
                cursor: "pointer",
                textAlign: "left",
                fontFamily: tokens.font.body,
                color: tokens.fg.primary,
                transition: "border-color .12s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = tokens.fg.accent)}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = tokens.border.subtle)}
            >
              <div style={{ fontSize: 13, fontWeight: 600 }}>{p.label}</div>
              <div style={{ fontSize: 11, color: tokens.fg.muted, marginTop: 4, lineHeight: 1.5 }}>{p.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 14, color: tokens.fg.primary, fontWeight: 600 }}>
          {STRINGS.style.layout.title}
        </h3>
        <SegmentedControl
          value={config.style.layout}
          onChange={(v) => update({ layout: v as EpisodeConfig["style"]["layout"] })}
          options={STRINGS.style.layout.options}
        />
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 14, color: tokens.fg.primary, fontWeight: 600 }}>
          {STRINGS.style.highlight.title}
        </h3>
        <SegmentedControl
          value={config.style.highlight}
          onChange={(v) => update({ highlight: v as EpisodeConfig["style"]["highlight"] })}
          options={STRINGS.style.highlight.options}
        />
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 14, color: tokens.fg.primary, fontWeight: 600 }}>
          {STRINGS.style.caption.title}
        </h3>
        <SegmentedControl
          value={config.style.caption}
          onChange={(v) => update({ caption: v as EpisodeConfig["style"]["caption"] })}
          options={STRINGS.style.caption.options}
        />
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 14, color: tokens.fg.primary, fontWeight: 600 }}>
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
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 100px", gap: tokens.space[2] }}>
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
                  placeholder="bg/studio.jpg"
                />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[2] }}>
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
              <NumberInput
                value={config.style.background.noiseScale ?? 60}
                onChange={(v) => updateBg({ noiseScale: v })}
              />
            </Field>
          )}
        </div>
      </div>

      <div>
        <h3 style={{ margin: `0 0 ${tokens.space[3]}px`, fontSize: 14, color: tokens.fg.primary, fontWeight: 600 }}>
          {STRINGS.style.waveform.title}
        </h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[3] }}>
          <Field label={STRINGS.style.waveform.position}>
            <Select
              value={config.style.waveform.position}
              onChange={(v) => updateWave({ position: v as EpisodeConfig["style"]["waveform"]["position"] })}
              options={STRINGS.style.waveform.positions}
            />
          </Field>
          <Field label={STRINGS.style.waveform.height}>
            <NumberInput
              value={config.style.waveform.height}
              onChange={(v) => updateWave({ height: v })}
              min={0}
              max={200}
            />
          </Field>
        </div>
        <Field label={STRINGS.style.waveform.color}>
          <ColorInput value={config.style.waveform.color} onChange={(v) => updateWave({ color: v })} />
        </Field>
        <label style={{ display: "flex", alignItems: "center", gap: 8, color: tokens.fg.primary, fontSize: 13 }}>
          <input
            type="checkbox"
            checked={config.style.waveform.enabled}
            onChange={(e) => updateWave({ enabled: e.target.checked })}
            style={{ accentColor: tokens.fg.accent, width: 16, height: 16 }}
          />
          {STRINGS.style.waveform.enabled}
        </label>
      </div>
    </div>
  );
};
