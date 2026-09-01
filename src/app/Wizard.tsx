// Hallmark · macrostructure: Workbench entry · theme: Newsprint
// Wizard: 4-step onboarding (per STRINGS.wizard.steps). Roman numerals on each step.

import React, { useState } from "react";
import { tokens } from "./tokens";
import { STRINGS } from "./i18n";
import { Button, Field, ColorInput, NumberField, Select, EmptyState, FontInput, FrameInput } from "./ui";
import { COLOR_PRESETS } from "./presets";
import type { EpisodeConfig, Speaker, Track, Cue } from "../types";
import { loadExample } from "./exampleLoader";
import { importSubtitleFile } from "./subtitleImport";

type Props = {
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
  onComplete: () => void;
  onToast: (m: string, t?: "success" | "error" | "info") => void;
};

export const Wizard: React.FC<Props> = ({ config, onChange, onComplete, onToast }) => {
  const [step, setStep] = useState(0);
  const steps = STRINGS.wizard.steps;
  const total = steps.length;

  const canAdvance = (s: number): boolean => {
    if (s === 0) return config.meta.title.trim().length > 0;
    if (s === 1) return config.speakers.length >= 2;
    if (s === 2) return config.tracks.length >= Math.min(1, config.speakers.length);
    if (s === 3) return config.cues.length > 0;
    return true;
  };

  const next = () => {
    if (step < total - 1) setStep(step + 1);
    else onComplete();
  };
  const back = () => setStep(Math.max(0, step - 1));

  return (
    <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", height: "100%", background: tokens.color.paper }}>
      {/* Left: 目录（罗马数字） */}
      <aside
        style={{
          background: tokens.color.paper,
          borderRight: `${tokens.rule.body} solid ${tokens.color.ink}`,
          padding: tokens.space[8],
          display: "flex",
          flexDirection: "column",
          overflow: "auto",
        }}
      >
        <div style={{ marginBottom: tokens.space[8] }}>
          <div
            style={{
              fontSize: tokens.text.xs,
              color: tokens.color.inkMute,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              marginBottom: tokens.space[1],
            }}
          >
            {STRINGS.wizard.badge}
          </div>
          <h1
            style={{
              margin: 0,
              fontFamily: tokens.font.display,
              fontSize: tokens.text["2xl"],
              fontWeight: 700,
              color: tokens.color.ink,
              lineHeight: 1.15,
            }}
          >
            {STRINGS.wizard.title}
          </h1>
          <p
            style={{
              margin: `${tokens.space[3]} 0 0`,
              fontFamily: tokens.font.display,
              fontStyle: "italic",
              fontSize: tokens.text.md,
              color: tokens.color.inkSoft,
              lineHeight: 1.5,
            }}
          >
            {STRINGS.wizard.subtitle}
          </p>
        </div>

        <nav style={{ flex: 1 }}>
          {steps.map((s, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <button
                key={i}
                onClick={() => setStep(i)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  background: "transparent",
                  border: "none",
                  borderLeft: `${tokens.rule.heavy} solid ${active ? tokens.color.accent : "transparent"}`,
                  color: active ? tokens.color.ink : done ? tokens.color.inkSoft : tokens.color.inkMute,
                  padding: `${tokens.space[3]} ${tokens.space[4]}`,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "baseline",
                  gap: 12,
                  fontFamily: tokens.font.body,
                }}
              >
                <span
                  style={{
                    fontFamily: tokens.font.display,
                    fontStyle: "italic",
                    fontSize: tokens.text.md,
                    color: active ? tokens.color.accent : done ? tokens.color.statusSuccess : tokens.color.inkMute,
                    minWidth: 32,
                  }}
                >
                  {done ? "✓" : s.icon}
                </span>
                <span style={{ fontSize: tokens.text.base, fontWeight: active ? 700 : 500 }}>{s.title}</span>
              </button>
            );
          })}
        </nav>

        <div
          style={{
            borderTop: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`,
            paddingTop: tokens.space[4],
            fontSize: tokens.text.xs,
            color: tokens.color.inkMute,
            fontFamily: tokens.font.mono,
            lineHeight: 1.6,
          }}
        >
          说话人：{config.speakers.length}　　音轨：{config.tracks.length}　　台词：{config.cues.length}
        </div>
      </aside>

      {/* Right: 当前步骤内容 */}
      <main style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ flex: 1, overflow: "auto", padding: tokens.space[12] }}>
          <div style={{ maxWidth: 720, margin: "0 auto" }}>
            <div
              style={{
                fontSize: tokens.text.xs,
                color: tokens.color.inkMute,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                marginBottom: tokens.space[3],
                fontFamily: tokens.font.body,
              }}
            >
              第 {step + 1} 步 / 共 {total} 步
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: tokens.font.display,
                fontSize: tokens.text["3xl"],
                fontWeight: 700,
                color: tokens.color.ink,
                lineHeight: 1.05,
              }}
            >
              {steps[step]!.title}
            </h2>
            <p
              style={{
                margin: `${tokens.space[4]} 0 ${tokens.space[3]}`,
                fontFamily: tokens.font.display,
                fontStyle: "italic",
                fontSize: tokens.text.lg,
                color: tokens.color.inkSoft,
                lineHeight: 1.5,
              }}
            >
              {steps[step]!.body}
            </p>
            <div
              style={{
                background: tokens.color.paperSunken,
                borderLeft: `${tokens.rule.heavy} solid ${tokens.color.accent}`,
                padding: `${tokens.space[3]} ${tokens.space[4]}`,
                fontSize: tokens.text.sm,
                color: tokens.color.inkSoft,
                fontFamily: tokens.font.body,
                marginBottom: tokens.space[8],
                lineHeight: 1.6,
              }}
            >
              <strong style={{ color: tokens.color.accent }}>提示：</strong>
              {steps[step]!.hint}
            </div>

            {step === 0 && <Step0Meta config={config} onChange={onChange} onLoadExample={() => {
              try {
                const ex = loadExample();
                onChange(ex);
                onToast(STRINGS.toast.exampleLoaded, "success");
              } catch (e) {
                onToast(STRINGS.toast.importFail(e instanceof Error ? e.message : String(e)), "error");
              }
            }} />}
            {step === 1 && <Step1Speakers config={config} onChange={onChange} />}
            {step === 2 && <Step2Tracks config={config} onChange={onChange} />}
            {step === 3 && <Step3Cues config={config} onChange={onChange} onToast={onToast} />}
            {step === 4 && <Step4Style config={config} onChange={onChange} />}
          </div>
        </div>

        {/* 底栏：上一步 / 下一步 */}
        <div
          style={{
            height: 80,
            background: tokens.color.paper,
            borderTop: `${tokens.rule.heavy} solid ${tokens.color.ink}`,
            display: "flex",
            alignItems: "center",
            padding: `0 ${tokens.space[12]}`,
            gap: tokens.space[3],
            flexShrink: 0,
          }}
        >
          <Button variant="ghost" onClick={onComplete}>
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
            title={!canAdvance(step) ? "先把这一步填完" : undefined}
          >
            {step < total - 1 ? STRINGS.wizard.next : STRINGS.wizard.done} →
          </Button>
        </div>
      </main>
    </div>
  );
};

// ============ 各步骤 ============

const inputStyle: React.CSSProperties = {
  background: "transparent",
  color: tokens.color.ink,
  border: "none",
  borderBottom: `${tokens.rule.body} solid ${tokens.color.ink}`,
  borderRadius: 0,
  padding: "8px 0",
  fontSize: tokens.text.base,
  outline: "none",
  fontFamily: tokens.font.body,
  width: "100%",
  boxSizing: "border-box",
};

const Step0Meta: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void; onLoadExample: () => void }> = ({ config, onChange, onLoadExample }) => {
  return (
    <div>
      <Field label={STRINGS.meta.title} required>
        <input
          type="text"
          value={config.meta.title}
          onChange={(e) => onChange({ ...config, meta: { ...config.meta, title: e.target.value } })}
          placeholder="比如：游戏夜话 第 12 期"
          style={{ ...inputStyle, fontFamily: tokens.font.display, fontSize: tokens.text.xl }}
        />
      </Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[4] }}>
        <Field label={STRINGS.meta.episodeNo} required>
          <input type="number" min={1} step={1} value={config.meta.episodeNo} onChange={(e) => onChange({ ...config, meta: { ...config.meta, episodeNo: +e.target.value } })} style={inputStyle} />
        </Field>
        <Field label={STRINGS.meta.date}>
          <input type="text" value={config.meta.date} onChange={(e) => onChange({ ...config, meta: { ...config.meta, date: e.target.value } })} placeholder="2026-08-27" style={inputStyle} />
        </Field>
      </div>
      <Field label={STRINGS.meta.frame}>
        <FrameInput width={config.meta.width} height={config.meta.height} onChange={(w, h) => onChange({ ...config, meta: { ...config.meta, width: w, height: h } })} />
      </Field>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: tokens.space[4] }}>
        <Field label={STRINGS.meta.fps}>
          <Select label="" value={String(config.meta.fps)} onChange={(v) => onChange({ ...config, meta: { ...config.meta, fps: +v } })} options={[
            { value: "24", label: "24 fps（电影）" },
            { value: "25", label: "25 fps（PAL）" },
            { value: "30", label: "30 fps（默认）" },
            { value: "60", label: "60 fps（游戏）" },
          ]} />
        </Field>
        <Field label={STRINGS.meta.width}>
          <Select label="" value={String(config.meta.width)} onChange={(v) => onChange({ ...config, meta: { ...config.meta, width: +v } })} options={[
            { value: "1280", label: "1280 (720p)" },
            { value: "1920", label: "1920 (1080p)" },
            { value: "2560", label: "2560 (1440p)" },
            { value: "3840", label: "3840 (4K)" },
          ]} />
        </Field>
        <Field label={STRINGS.meta.height}>
          <Select label="" value={String(config.meta.height)} onChange={(v) => onChange({ ...config, meta: { ...config.meta, height: +v } })} options={[
            { value: "720", label: "720" },
            { value: "1080", label: "1080" },
            { value: "1440", label: "1440" },
            { value: "2160", label: "2160" },
          ]} />
        </Field>
      </div>

      <div
        style={{
          marginTop: tokens.space[8],
          padding: tokens.space[5],
          background: tokens.color.paperRaised,
          border: `${tokens.rule.body} solid ${tokens.color.ink}`,
          display: "flex",
          alignItems: "center",
          gap: tokens.space[5],
        }}
      >
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: tokens.font.display, fontSize: tokens.text.lg, fontWeight: 700, marginBottom: tokens.space[2] }}>
            不愿自己填？载入示例看一段
          </div>
          <div style={{ fontSize: tokens.text.sm, color: tokens.color.inkSoft, lineHeight: 1.6 }}>
            示例里包含 2 位说话人、30 秒对话、已经配好的样式。可以直接渲染看效果，再回头改。
          </div>
        </div>
        <Button variant="primary" onClick={onLoadExample}>
          载入示例 →
        </Button>
      </div>
    </div>
  );
};

const Step1Speakers: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const add = () => {
    const idx = config.speakers.length + 1;
    const color = COLOR_PRESETS[(idx - 1) % COLOR_PRESETS.length]!.value;
    onChange({ ...config, speakers: [...config.speakers, { id: `speaker${idx}`, name: `说话人 ${idx}`, color, avatar: "" }] });
  };
  const update = (i: number, patch: Partial<Speaker>) => onChange({ ...config, speakers: config.speakers.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const remove = (i: number) => onChange({ ...config, speakers: config.speakers.filter((_, j) => j !== i) });

  return (
    <div>
      {config.speakers.length === 0 && <EmptyState icon="✶" message={STRINGS.speakers.empty} cta={{ label: STRINGS.speakers.add, onClick: add }} />}
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[6] }}>
        {config.speakers.map((s, i) => (
          <div key={i} style={{ background: tokens.color.paperRaised, border: `${tokens.rule.body} solid ${tokens.color.ink}`, padding: tokens.space[5] }}>
            <div style={{ display: "flex", alignItems: "center", gap: tokens.space[3], marginBottom: tokens.space[4] }}>
              <span style={{ fontFamily: tokens.font.display, fontStyle: "italic", color: tokens.color.accent, fontSize: tokens.text.xl }}>{i + 1}.</span>
              <div style={{ width: 36, height: 36, borderRadius: 9999, background: s.color, border: `${tokens.rule.body} solid ${tokens.color.ink}` }} />
              <strong style={{ fontFamily: tokens.font.display, fontSize: tokens.text.lg, flex: 1 }}>{s.name || "未命名"}</strong>
              <Button variant="danger" onClick={() => remove(i)}>{STRINGS.fields.remove}</Button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[4] }}>
              <Field label={STRINGS.speakers.name} required>
                <input type="text" value={s.name} onChange={(e) => update(i, { name: e.target.value })} placeholder="比如：老王" style={inputStyle} />
              </Field>
              <Field label={STRINGS.speakers.id} hint="程序内部用的唯一标识，别用中文">
                <input type="text" value={s.id} onChange={(e) => update(i, { id: e.target.value.replace(/\s/g, "_") })} style={{ ...inputStyle, fontFamily: tokens.font.mono }} />
              </Field>
            </div>
            <Field label={STRINGS.speakers.color}>
              <ColorInput value={s.color} onChange={(v) => update(i, { color: v })} />
            </Field>
            <Field label={STRINGS.speakers.avatar} hint="public 下的相对路径">
              <input type="text" value={s.avatar} onChange={(e) => update(i, { avatar: e.target.value })} placeholder="avatars/laowang.png" style={inputStyle} />
            </Field>
            <Field label={STRINGS.speakers.glowColor} hint="高亮时头像外圈的光环色">
              <ColorInput value={s.glowColor ?? ""} onChange={(v) => update(i, { glowColor: v })} />
            </Field>
            <Field label={STRINGS.speakers.fontFamily} hint="用系统已安装的字体">
              <FontInput value={s.fontFamily ?? ""} onChange={(v) => update(i, { fontFamily: v || undefined })} />
            </Field>
          </div>
        ))}
      </div>
      {config.speakers.length > 0 && <div style={{ marginTop: tokens.space[5] }}><Button variant="primary" onClick={add}>{STRINGS.speakers.add}</Button></div>}
    </div>
  );
};

const Step2Tracks: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const add = () => onChange({ ...config, tracks: [...config.tracks, { speakerId: config.speakers[0]?.id ?? "", file: "" }] });
  const update = (i: number, patch: Partial<Track>) => onChange({ ...config, tracks: config.tracks.map((t, j) => (j === i ? { ...t, ...patch } : t)) });
  const remove = (i: number) => onChange({ ...config, tracks: config.tracks.filter((_, j) => j !== i) });

  return (
    <div>
      {config.tracks.length === 0 && config.speakers.length > 0 && <EmptyState icon="✦" message={STRINGS.tracks.empty} cta={{ label: STRINGS.tracks.add, onClick: add }} />}
      {config.speakers.length === 0 && <EmptyState icon="!" message="请先在第 II 步添加说话人，再来关联音轨。" />}
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[5] }}>
        {config.tracks.map((t, i) => {
          const speaker = config.speakers.find((s) => s.id === t.speakerId);
          return (
            <div key={i} style={{ background: tokens.color.paperRaised, border: `${tokens.rule.body} solid ${tokens.color.ink}`, padding: tokens.space[5] }}>
              <div style={{ display: "flex", alignItems: "center", gap: tokens.space[3], marginBottom: tokens.space[4] }}>
                <span style={{ fontFamily: tokens.font.display, fontStyle: "italic", color: tokens.color.accent, fontSize: tokens.text.xl }}>{i + 1}.</span>
                <div style={{ width: 14, height: 14, background: speaker?.color ?? tokens.color.inkMute }} />
                <strong style={{ fontFamily: tokens.font.display, fontSize: tokens.text.lg, flex: 1 }}>{speaker?.name ?? "未关联"}</strong>
                <Button variant="danger" onClick={() => remove(i)}>{STRINGS.fields.remove}</Button>
              </div>
              <Field label={STRINGS.tracks.speakerId} required>
                <Select label="" value={t.speakerId} onChange={(v) => update(i, { speakerId: v })} options={config.speakers.map((s) => ({ value: s.id, label: s.name || s.id }))} />
              </Field>
              <Field label={STRINGS.tracks.file} hint="public 下相对路径">
                <input type="text" value={t.file} onChange={(e) => update(i, { file: e.target.value })} placeholder="audio/laowang.wav" style={inputStyle} />
              </Field>
              <Field label={STRINGS.tracks.gainDb} hint="0 为原声">
                <input type="number" value={t.gainDb ?? 0} step={0.5} onChange={(e) => update(i, { gainDb: +e.target.value })} style={inputStyle} />
              </Field>
            </div>
          );
        })}
      </div>
      {config.speakers.length > 0 && config.tracks.length > 0 && <div style={{ marginTop: tokens.space[5] }}><Button variant="primary" onClick={add}>{STRINGS.tracks.add}</Button></div>}
    </div>
  );
};

const Step3Cues: React.FC<{
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
  onToast: (m: string, t?: "success" | "error" | "info") => void;
}> = ({ config, onChange, onToast }) => {
  const fileRef = React.useRef<HTMLInputElement>(null);
  const add = () => onChange({ ...config, cues: [...config.cues, { start: 0, end: 1, speakerId: config.speakers[0]?.id ?? "", text: "" }] });
  const update = (i: number, patch: Partial<Cue>) => onChange({ ...config, cues: config.cues.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const remove = (i: number) => onChange({ ...config, cues: config.cues.filter((_, j) => j !== i) });

  return (
    <div>
      <div style={{ display: "flex", gap: tokens.space[3], marginBottom: tokens.space[5] }}>
        <Button variant="primary" onClick={() => fileRef.current?.click()}>📂 导入字幕文件</Button>
        <Button variant="secondary" onClick={add}>+ 加一条台词</Button>
        <input ref={fileRef} type="file" accept=".srt,.vtt,.json" style={{ display: "none" }} onChange={async (e) => {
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
        }} />
      </div>
      {config.cues.length === 0 && <EmptyState icon="✎" message={STRINGS.cues.empty} />}
      <div style={{ display: "flex", flexDirection: "column", gap: tokens.space[3] }}>
        {config.cues.map((c, i) => {
          const speaker = config.speakers.find((s) => s.id === c.speakerId);
          return (
            <div key={i} style={{ background: tokens.color.paperRaised, border: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`, borderLeft: `${tokens.rule.body} solid ${speaker?.color ?? tokens.color.accent}`, padding: tokens.space[3] }}>
              <div style={{ display: "grid", gridTemplateColumns: "80px 80px 140px 1fr auto", gap: tokens.space[2], alignItems: "center" }}>
                <input type="number" step={0.1} min={0} value={c.start} onChange={(e) => update(i, { start: +e.target.value })} style={inputStyle} />
                <input type="number" step={0.1} min={0} value={c.end} onChange={(e) => update(i, { end: +e.target.value })} style={inputStyle} />
                <select value={c.speakerId} onChange={(e) => update(i, { speakerId: e.target.value })} style={{ ...inputStyle, appearance: "none" }}>
                  {config.speakers.map((s) => <option key={s.id} value={s.id}>{s.name || s.id}</option>)}
                </select>
                <input type="text" value={c.text} onChange={(e) => update(i, { text: e.target.value })} placeholder="台词内容…" style={inputStyle} />
                <Button variant="danger" onClick={() => remove(i)} style={{ padding: "4px 8px", fontSize: 10 }}>删</Button>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: tokens.space[4], fontSize: tokens.text.xs, color: tokens.color.inkMute, lineHeight: 1.6 }}>
        💡 字幕文件里每行写 <code style={{ background: tokens.color.paperSunken, padding: "1px 4px", fontFamily: tokens.font.mono }}>speaker1: 大家好</code> 这种格式，就会自动按说话人分配。
      </div>
    </div>
  );
};

const PRESET_STYLES: Record<string, EpisodeConfig["style"]> = {
  default: {
    layout: "horizontal", highlight: "scaleBrightness", caption: "bar",
    background: { type: "gradient", colorFrom: "#1a1d24", colorTo: "#2a2233", angle: 180 },
    waveform: { enabled: true, position: "aboveCaption", height: 60, color: "#ffffff" },
  },
  warm: {
    layout: "horizontal", highlight: "glowDimOthers", caption: "named",
    background: { type: "gradient", colorFrom: "#3a1f1a", colorTo: "#5a2c1a", angle: 180 },
    waveform: { enabled: true, position: "underAvatar", height: 80, color: "#ffb380" },
  },
  fresh: {
    layout: "arc", highlight: "scaleBrightness", caption: "bar",
    background: { type: "gradient", colorFrom: "#0a2a3a", colorTo: "#1a4a5a", angle: 200 },
    waveform: { enabled: false, position: "off", height: 50, color: "#7fe3dc" },
  },
  broadcast: {
    layout: "hostWithGuests", highlight: "glowDimOthers", caption: "galgame",
    background: { type: "solid", color: "#000000" },
    waveform: { enabled: false, position: "off", height: 50, color: "#ffffff" },
  },
  editorial: {
    layout: "horizontal", highlight: "scaleBrightness", caption: "named",
    background: { type: "solid", color: "#f6f4ee" },
    waveform: { enabled: false, position: "off", height: 50, color: "#1a1815" },
  },
  terminal: {
    layout: "vertical", highlight: "scaleBrightness", caption: "galgame",
    background: { type: "solid", color: "#0a0e0a" },
    waveform: { enabled: false, position: "off", height: 40, color: "#3ecf8e" },
  },
  pop: {
    layout: "horizontal", highlight: "scaleBrightness", caption: "bar",
    background: { type: "solid", color: "#f4f0e8" },
    waveform: { enabled: true, position: "underAvatar", height: 50, color: "#ff6b9d" },
  },
  lofi: {
    layout: "vertical", highlight: "scaleBrightness", caption: "named",
    background: { type: "noise", color: "#1a1815", noiseScale: 40 },
    waveform: { enabled: true, position: "aboveCaption", height: 50, color: "#f4f0e8" },
  },
};

const Step4Style: React.FC<{ config: EpisodeConfig; onChange: (c: EpisodeConfig) => void }> = ({ config, onChange }) => {
  const applyPreset = (style: EpisodeConfig["style"]) => {
    onChange({ ...config, style });
  };
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: tokens.space[2] }}>
        {STRINGS.style.presets.map((p) => {
          const ps = PRESET_STYLES[p.id];
          const active = JSON.stringify(ps) === JSON.stringify(config.style);
          return (
            <button
              key={p.id}
              onClick={() => ps && applyPreset(ps)}
              style={{
                textAlign: "left",
                background: active ? tokens.color.accentSoft : tokens.color.paperRaised,
                border: `${tokens.rule.body} solid ${active ? tokens.color.accent : tokens.color.ink}`,
                borderRadius: 0,
                padding: tokens.space[3],
                cursor: "pointer",
                fontFamily: tokens.font.body,
                minHeight: 80,
                position: "relative",
              }}
            >
              <div style={{ fontFamily: tokens.font.display, fontSize: tokens.text.md, fontWeight: 700, marginBottom: 2 }}>
                {p.label}
                {active && <span style={{ marginLeft: 6, color: tokens.color.accent }}>✓</span>}
              </div>
              <div style={{ fontSize: tokens.text.xs, color: tokens.color.inkMute, lineHeight: 1.4 }}>{p.desc}</div>
            </button>
          );
        })}
      </div>
      <div style={{ marginTop: tokens.space[4], fontSize: tokens.text.xs, color: tokens.color.inkMute, lineHeight: 1.6 }}>
        💡 挑完进入工作台，每项仍可单独调整。
      </div>
    </div>
  );
};
