import React, { useRef, useState } from "react";
import type {
  BackgroundConfig,
  BackgroundType,
  Cue,
  EpisodeConfig,
  EpisodeMeta,
  HighlightKind,
  LayoutKind,
  Speaker,
  Track,
  WaveformConfig,
  WaveformPosition,
} from "../types";
import { TextField, NumberField, BoolField, ColorField, SelectField, FontField } from "./fields";
import { tokens } from "./tokens";
import { STRINGS, tSection, tButton, tEmpty, tMeta, tSpeaker, tTrack, tCue, tLayout, tHighlight, tCaption, tBgType, tWavePos, tStyleField } from "./i18n";
import { Section, ArrayCard, Button, Toast, EmptyState, HelpHint } from "./components";
import { exportConfigToJson, importConfigFromJson } from "./io";
import { importSubtitleFile } from "./subtitleImport";

export interface ConfigPanelProps {
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
  onLoadExample?: () => void;
  onReset?: () => void;
  onJumpToCue?: (startSec: number) => void;
}

const rowBtn = (variant: "primary" | "secondary" | "danger" = "secondary"): React.CSSProperties => ({
  fontSize: 12,
});

function update<T>(obj: T, patch: Partial<T>): T {
  return { ...obj, ...patch };
}

const LAYOUT_OPTIONS: { value: LayoutKind; label: string }[] = [
  { value: "horizontal", label: tLayout("horizontal") },
  { value: "vertical", label: tLayout("vertical") },
  { value: "hostWithGuests", label: tLayout("hostWithGuests") },
  { value: "arc", label: tLayout("arc") },
];

const HIGHLIGHT_OPTIONS: { value: HighlightKind; label: string }[] = [
  { value: "scaleBrightness", label: tHighlight("scaleBrightness") },
  { value: "glowDimOthers", label: tHighlight("glowDimOthers") },
];

const CAPTION_OPTIONS: { value: "bar" | "named" | "galgame"; label: string }[] = [
  { value: "bar", label: tCaption("bar") },
  { value: "named", label: tCaption("named") },
  { value: "galgame", label: tCaption("galgame") },
];

const BG_TYPE_OPTIONS: { value: BackgroundType; label: string }[] = [
  { value: "solid", label: tBgType("solid") },
  { value: "gradient", label: tBgType("gradient") },
  { value: "image", label: tBgType("image") },
  { value: "noise", label: tBgType("noise") },
];

const WAVEFORM_POS_OPTIONS: { value: WaveformPosition; label: string }[] = [
  { value: "underAvatar", label: tWavePos("underAvatar") },
  { value: "aboveCaption", label: tWavePos("aboveCaption") },
  { value: "off", label: tWavePos("off") },
];

const speakerOptions = (config: EpisodeConfig) =>
  config.speakers.map((s) => ({ value: s.id, label: s.name || s.id }));

export const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, onChange, onLoadExample, onReset, onJumpToCue }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const subtitleInputRef = useRef<HTMLInputElement>(null);
  const [toastState, setToastState] = useState<{ message: string; type: "success" | "error" | "info"; id: number } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToastState({ message, type, id: Date.now() });
  };

  const setMeta = (patch: Partial<EpisodeMeta>) => onChange(update(config, { meta: update(config.meta, patch) }));
  const setStyle = <K extends keyof EpisodeConfig["style"]>(key: K, value: EpisodeConfig["style"][K]) =>
    onChange(update(config, { style: update(config.style, { [key]: value }) }));
  const setBackground = (patch: Partial<BackgroundConfig>) => setStyle("background", update(config.style.background, patch));
  const setWaveform = (patch: Partial<WaveformConfig>) => setStyle("waveform", update(config.style.waveform, patch));
  const setSpeakers = (next: Speaker[]) => onChange(update(config, { speakers: next }));
  const setTracks = (next: Track[]) => onChange(update(config, { tracks: next }));
  const setCues = (next: Cue[]) => onChange(update(config, { cues: next }));

  const onExport = () => {
    const text = exportConfigToJson(config);
    const blob = new Blob([text], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${config.meta.title || "episode"}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(STRINGS.toast.saved, "success");
  };

  const onImportFile = async (file: File) => {
    try {
      const text = await file.text();
      const next = importConfigFromJson(text);
      onChange(next);
      showToast(STRINGS.toast.saved, "success");
    } catch (e) {
      showToast(STRINGS.toast.importFailed(e instanceof Error ? e.message : String(e)), "error");
    }
  };

  const onImportSubtitle = async (file: File) => {
    try {
      const cues = await importSubtitleFile(file, config.speakers[0]?.id ?? "spk-1");
      setCues([...config.cues, ...cues]);
      showToast(STRINGS.toast.subtitleImported(cues.length), "success");
    } catch (e) {
      showToast(STRINGS.toast.importFailed(e instanceof Error ? e.message : String(e)), "error");
    }
  };

  return (
    <div style={{ fontSize: 13, color: tokens.fg.primary, padding: "0 4px" }}>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {onLoadExample && (
          <Button variant="secondary" onClick={onLoadExample}>
            {tButton("loadExample")}
          </Button>
        )}
        <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
          {tButton("import")}
        </Button>
        <Button variant="primary" onClick={onExport}>
          {tButton("export")}
        </Button>
        {onReset && (
          <Button variant="danger" onClick={onReset}>
            {tButton("reset")}
          </Button>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          style={{ display: "none" }}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onImportFile(f);
            e.target.value = "";
          }}
        />
      </div>

      <Section title={tSection("meta")}>
        <TextField label={tMeta("title")} value={config.meta.title} onChange={(v) => setMeta({ title: v })} />
        <NumberField label={tMeta("episodeNo")} value={config.meta.episodeNo} onChange={(v) => setMeta({ episodeNo: v })} min={1} step={1} />
        <TextField label={tMeta("date")} value={config.meta.date} onChange={(v) => setMeta({ date: v })} placeholder="2026-08-27" />
        <NumberField label={tMeta("fps")} value={config.meta.fps} onChange={(v) => setMeta({ fps: v })} min={1} step={1} />
        <NumberField label={tMeta("width")} value={config.meta.width} onChange={(v) => setMeta({ width: v })} min={1} step={1} />
        <NumberField label={tMeta("height")} value={config.meta.height} onChange={(v) => setMeta({ height: v })} min={1} step={1} />
      </Section>

      <Section title={tSection("speakers")} count={config.speakers.length}>
        {config.speakers.length === 0 && (
          <EmptyState
            message={tEmpty("speakers")}
            actionLabel={tButton("addSpeaker")}
            onAction={() =>
              setSpeakers([
                ...config.speakers,
                { id: `speaker${config.speakers.length + 1}`, name: "新说话人", color: "#7c6cff", avatar: "" },
              ])
            }
          />
        )}
        {config.speakers.map((s, i) => (
          <ArrayCard
            key={i}
            index={i}
            color="accent"
            onRemove={() => setSpeakers(config.speakers.filter((_, j) => j !== i))}
          >
            <div style={{ display: "flex", gap: 12, marginBottom: 8, alignItems: "center" }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 9999,
                  background: s.color,
                  border: `2px solid ${tokens.fg.accent}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 20,
                }}
              >
                {s.name?.slice(0, 1) || "?"}
              </div>
              <div style={{ flex: 1, color: tokens.fg.secondary, fontSize: 12 }}>
                {s.avatar ? `头像：${s.avatar}` : "未指定头像（用首字母占位）"}
              </div>
            </div>
            <TextField label={tSpeaker("id")} value={s.id} onChange={(v) => setSpeakers(config.speakers.map((x, j) => (j === i ? update(x, { id: v }) : x)))} />
            <TextField label={tSpeaker("name")} value={s.name} onChange={(v) => setSpeakers(config.speakers.map((x, j) => (j === i ? update(x, { name: v }) : x)))} />
            <ColorField label={tSpeaker("color")} value={s.color} onChange={(v) => setSpeakers(config.speakers.map((x, j) => (j === i ? update(x, { color: v }) : x)))} />
            <ColorField label={tSpeaker("glowColor")} value={s.glowColor ?? ""} onChange={(v) => setSpeakers(config.speakers.map((x, j) => (j === i ? update(x, { glowColor: v }) : x)))} />
            <TextField label={tSpeaker("avatar")} value={s.avatar} onChange={(v) => setSpeakers(config.speakers.map((x, j) => (j === i ? update(x, { avatar: v }) : x)))} placeholder="avatars/a.png" />
            <FontField label={tSpeaker("fontFamily")} value={s.fontFamily ?? ""} onChange={(v) => setSpeakers(config.speakers.map((x, j) => (j === i ? update(x, { fontFamily: v }) : x)))} />
            <NumberField label={tSpeaker("fontSize")} value={s.fontSize ?? 0} onChange={(v) => setSpeakers(config.speakers.map((x, j) => (j === i ? update(x, { fontSize: v }) : x)))} min={1} />
            <ColorField label={tSpeaker("textColor")} value={s.textColor ?? ""} onChange={(v) => setSpeakers(config.speakers.map((x, j) => (j === i ? update(x, { textColor: v }) : x)))} />
          </ArrayCard>
        ))}
        {config.speakers.length > 0 && (
          <Button variant="primary" onClick={() => setSpeakers([...config.speakers, { id: `speaker${config.speakers.length + 1}`, name: "新说话人", color: "#7c6cff", avatar: "" }])}>
            {tButton("addSpeaker")}
          </Button>
        )}
      </Section>

      <Section title={tSection("tracks")} count={config.tracks.length}>
        {config.tracks.length === 0 && (
          <EmptyState
            message={tEmpty("tracks")}
            actionLabel={tButton("addTrack")}
            onAction={() => setTracks([...config.tracks, { speakerId: config.speakers[0]?.id ?? "", file: "" }])}
          />
        )}
        {config.tracks.map((t, i) => (
          <ArrayCard key={i} index={i} color="success" onRemove={() => setTracks(config.tracks.filter((_, j) => j !== i))}>
            <SelectField
              label={tTrack("speakerId")}
              value={t.speakerId}
              onChange={(v) => setTracks(config.tracks.map((x, j) => (j === i ? update(x, { speakerId: v }) : x)))}
              options={speakerOptions(config)}
            />
            <TextField
              label={tTrack("file")}
              value={t.file}
              onChange={(v) => setTracks(config.tracks.map((x, j) => (j === i ? update(x, { file: v }) : x)))}
              placeholder="audio/a.wav"
            />
            <NumberField
              label={tTrack("gainDb")}
              value={t.gainDb ?? 0}
              onChange={(v) => setTracks(config.tracks.map((x, j) => (j === i ? update(x, { gainDb: v }) : x)))}
              step={0.5}
            />
          </ArrayCard>
        ))}
        {config.tracks.length > 0 && (
          <Button variant="primary" onClick={() => setTracks([...config.tracks, { speakerId: config.speakers[0]?.id ?? "", file: "" }])}>
            {tButton("addTrack")}
          </Button>
        )}
      </Section>

      <Section title={tSection("cues")} count={config.cues.length}>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <Button variant="primary" onClick={() => subtitleInputRef.current?.click()}>
            {tButton("importSubtitles")}
          </Button>
          <input
            ref={subtitleInputRef}
            type="file"
            accept=".srt,.vtt,.json"
            style={{ display: "none" }}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onImportSubtitle(f);
              e.target.value = "";
            }}
          />
        </div>
        {config.cues.length === 0 && (
          <EmptyState
            message={tEmpty("cues")}
            actionLabel={tButton("addCue")}
            onAction={() =>
              setCues([
                ...config.cues,
                { start: 0, end: 1, speakerId: config.speakers[0]?.id ?? "", text: "" },
              ])
            }
          />
        )}
        {config.cues.map((c, i) => (
          <ArrayCard key={i} index={i} color="warning" onRemove={() => setCues(config.cues.filter((_, j) => j !== i))}>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-end" }}>
              <div style={{ flex: 1 }}>
                <NumberField
                  label={tCue("start")}
                  value={c.start}
                  onChange={(v) => setCues(config.cues.map((x, j) => (j === i ? update(x, { start: v }) : x)))}
                  min={0}
                  step={0.1}
                />
              </div>
              <div style={{ flex: 1 }}>
                <NumberField
                  label={tCue("end")}
                  value={c.end}
                  onChange={(v) => setCues(config.cues.map((x, j) => (j === i ? update(x, { end: v }) : x)))}
                  min={0}
                  step={0.1}
                />
              </div>
              {onJumpToCue && (
                <Button variant="secondary" onClick={() => onJumpToCue(c.start)} style={{ marginBottom: 8 }}>
                  ▶ {tButton("jumpToCue")}
                </Button>
              )}
            </div>
            <SelectField
              label={tCue("speakerId")}
              value={c.speakerId}
              onChange={(v) => setCues(config.cues.map((x, j) => (j === i ? update(x, { speakerId: v }) : x)))}
              options={speakerOptions(config)}
            />
            <TextField
              label={tCue("text")}
              value={c.text}
              onChange={(v) => setCues(config.cues.map((x, j) => (j === i ? update(x, { text: v }) : x)))}
              placeholder="输入台词…"
            />
          </ArrayCard>
        ))}
        {config.cues.length > 0 && (
          <Button
            variant="primary"
            onClick={() => setCues([...config.cues, { start: 0, end: 1, speakerId: config.speakers[0]?.id ?? "", text: "" }])}
          >
            {tButton("addCue")}
          </Button>
        )}
      </Section>

      <Section title={tSection("style")}>
        <SelectField label={tStyleField("layout")} value={config.style.layout} onChange={(v) => setStyle("layout", v)} options={LAYOUT_OPTIONS} />
        <SelectField label={tStyleField("highlight")} value={config.style.highlight} onChange={(v) => setStyle("highlight", v)} options={HIGHLIGHT_OPTIONS} />
        <SelectField label={tStyleField("caption")} value={config.style.caption} onChange={(v) => setStyle("caption", v)} options={CAPTION_OPTIONS} />

        <div style={{ marginTop: 12, marginBottom: 4, color: tokens.fg.secondary, fontSize: 12, fontWeight: 600 }}>
          {tStyleField("background")}
        </div>
        <SelectField
          label={tStyleField("type")}
          value={config.style.background.type}
          onChange={(v) => setBackground({ type: v })}
          options={BG_TYPE_OPTIONS}
        />
        {config.style.background.type === "solid" && (
          <ColorField label={tStyleField("color")} value={config.style.background.color ?? ""} onChange={(v) => setBackground({ color: v })} />
        )}
        {config.style.background.type === "gradient" && (
          <>
            <ColorField label={tStyleField("colorFrom")} value={config.style.background.colorFrom ?? ""} onChange={(v) => setBackground({ colorFrom: v })} />
            <ColorField label={tStyleField("colorTo")} value={config.style.background.colorTo ?? ""} onChange={(v) => setBackground({ colorTo: v })} />
            <NumberField label={tStyleField("angle")} value={config.style.background.angle ?? 0} onChange={(v) => setBackground({ angle: v })} />
          </>
        )}
        {config.style.background.type === "image" && (
          <>
            <TextField label={tStyleField("image")} value={config.style.background.image ?? ""} onChange={(v) => setBackground({ image: v })} />
            <NumberField label={tStyleField("blur")} value={config.style.background.blur ?? 0} onChange={(v) => setBackground({ blur: v })} />
            <NumberField
              label={tStyleField("dim")}
              value={config.style.background.dim ?? 0}
              onChange={(v) => setBackground({ dim: v })}
              min={0}
              max={1}
              step={0.05}
            />
          </>
        )}
        {config.style.background.type === "noise" && (
          <NumberField label={tStyleField("noiseScale")} value={config.style.background.noiseScale ?? 0} onChange={(v) => setBackground({ noiseScale: v })} />
        )}

        <div style={{ marginTop: 12, marginBottom: 4, color: tokens.fg.secondary, fontSize: 12, fontWeight: 600 }}>
          {tStyleField("waveform")}
        </div>
        <BoolField label={tStyleField("enabled")} value={config.style.waveform.enabled} onChange={(v) => setWaveform({ enabled: v })} />
        <SelectField
          label={tStyleField("position")}
          value={config.style.waveform.position}
          onChange={(v) => setWaveform({ position: v })}
          options={WAVEFORM_POS_OPTIONS}
        />
        <NumberField
          label={tStyleField("height")}
          value={config.style.waveform.height}
          onChange={(v) => setWaveform({ height: v })}
          min={1}
        />
        <ColorField label={tStyleField("color")} value={config.style.waveform.color} onChange={(v) => setWaveform({ color: v })} />
      </Section>

      {toastState && (
        <Toast key={toastState.id} message={toastState.message} type={toastState.type} onDismiss={() => setToastState(null)} />
      )}
    </div>
  );
};
