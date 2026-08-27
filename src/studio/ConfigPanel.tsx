import React, { useRef, useState } from "react";
import type {
  BackgroundConfig,
  BackgroundType,
  CaptionKind,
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
import { TextField } from "./fields/TextField";
import { NumberField } from "./fields/NumberField";
import { BoolField } from "./fields/BoolField";
import { ColorField } from "./fields/ColorField";
import { SelectField } from "./fields/SelectField";
import { FontField } from "./fields/FontField";
import { exportConfigToJson, importConfigFromJson } from "./io";

export interface ConfigPanelProps {
  config: EpisodeConfig;
  onChange: (c: EpisodeConfig) => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ borderBottom: "1px solid #2a2f3a" }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          textAlign: "left",
          background: "transparent",
          color: "#fff",
          border: "none",
          padding: "8px 0",
          fontSize: 14,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {open ? "▾" : "▸"} {title}
      </button>
      {open && <div style={{ padding: "4px 0 12px" }}>{children}</div>}
    </div>
  );
};

const rowBtn: React.CSSProperties = {
  background: "#2a2f3a",
  color: "#fff",
  border: "1px solid #3a4150",
  borderRadius: 4,
  padding: "2px 8px",
  fontSize: 12,
  cursor: "pointer",
};

function update<T>(obj: T, patch: Partial<T>): T {
  return { ...obj, ...patch };
}

const LAYOUT_OPTIONS: { value: LayoutKind; label: string }[] = [
  { value: "horizontal", label: "Horizontal" },
  { value: "vertical", label: "Vertical" },
  { value: "hostWithGuests", label: "Host with Guests" },
  { value: "arc", label: "Arc" },
];

const HIGHLIGHT_OPTIONS: { value: HighlightKind; label: string }[] = [
  { value: "scaleBrightness", label: "Scale + Brightness" },
  { value: "glowDimOthers", label: "Glow + Dim Others" },
];

const CAPTION_OPTIONS: { value: CaptionKind; label: string }[] = [
  { value: "bar", label: "Bar" },
  { value: "named", label: "Named" },
  { value: "galgame", label: "Galgame" },
];

const BG_TYPE_OPTIONS: { value: BackgroundType; label: string }[] = [
  { value: "solid", label: "Solid" },
  { value: "gradient", label: "Gradient" },
  { value: "image", label: "Image" },
  { value: "noise", label: "Noise" },
];

const WAVEFORM_POS_OPTIONS: { value: WaveformPosition; label: string }[] = [
  { value: "underAvatar", label: "Under Avatar" },
  { value: "aboveCaption", label: "Above Caption" },
  { value: "off", label: "Off" },
];

export const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const setMeta = (patch: Partial<EpisodeMeta>) =>
    onChange(update(config, { meta: update(config.meta, patch) }));

  const setStyle = <K extends keyof EpisodeConfig["style"]>(
    key: K,
    value: EpisodeConfig["style"][K],
  ) => onChange(update(config, { style: update(config.style, { [key]: value }) }));

  const setBackground = (patch: Partial<BackgroundConfig>) =>
    setStyle("background", update(config.style.background, patch));

  const setWaveform = (patch: Partial<WaveformConfig>) =>
    setStyle("waveform", update(config.style.waveform, patch));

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
  };

  const onImportFile = (file: File) => {
    setError(null);
    file
      .text()
      .then((text) => {
        try {
          const next = importConfigFromJson(text);
          onChange(next);
        } catch (e) {
          setError(e instanceof Error ? e.message : String(e));
        }
      })
      .catch((e) => setError(String(e)));
  };

  return (
    <div style={{ fontSize: 13 }}>
      <Section title="Meta">
        <TextField label="Title" value={config.meta.title} onChange={(v) => setMeta({ title: v })} />
        <NumberField
          label="Episode No"
          value={config.meta.episodeNo}
          onChange={(v) => setMeta({ episodeNo: v })}
          min={1}
          step={1}
        />
        <TextField label="Date" value={config.meta.date} onChange={(v) => setMeta({ date: v })} />
        <NumberField
          label="FPS"
          value={config.meta.fps}
          onChange={(v) => setMeta({ fps: v })}
          min={1}
          step={1}
        />
        <NumberField
          label="Width"
          value={config.meta.width}
          onChange={(v) => setMeta({ width: v })}
          min={1}
          step={1}
        />
        <NumberField
          label="Height"
          value={config.meta.height}
          onChange={(v) => setMeta({ height: v })}
          min={1}
          step={1}
        />
      </Section>

      <Section title={`Speakers (${config.speakers.length})`}>
        {config.speakers.map((s, i) => (
          <div
            key={i}
            style={{ border: "1px solid #2a2f3a", borderRadius: 4, padding: 8, marginBottom: 8 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <strong>#{i + 1}</strong>
              <button
                style={rowBtn}
                onClick={() => setSpeakers(config.speakers.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </div>
            <TextField
              label="id"
              value={s.id}
              onChange={(v) =>
                setSpeakers(
                  config.speakers.map((x, j) => (j === i ? update(x, { id: v }) : x)),
                )
              }
            />
            <TextField
              label="name"
              value={s.name}
              onChange={(v) =>
                setSpeakers(
                  config.speakers.map((x, j) => (j === i ? update(x, { name: v }) : x)),
                )
              }
            />
            <ColorField
              label="color"
              value={s.color}
              onChange={(v) =>
                setSpeakers(
                  config.speakers.map((x, j) => (j === i ? update(x, { color: v }) : x)),
                )
              }
            />
            <ColorField
              label="glowColor"
              value={s.glowColor ?? ""}
              onChange={(v) =>
                setSpeakers(
                  config.speakers.map((x, j) => (j === i ? update(x, { glowColor: v }) : x)),
                )
              }
            />
            <TextField
              label="avatar"
              value={s.avatar}
              onChange={(v) =>
                setSpeakers(
                  config.speakers.map((x, j) => (j === i ? update(x, { avatar: v }) : x)),
                )
              }
            />
            <FontField
              label="fontFamily"
              value={s.fontFamily ?? ""}
              onChange={(v) =>
                setSpeakers(
                  config.speakers.map((x, j) => (j === i ? update(x, { fontFamily: v }) : x)),
                )
              }
            />
            <NumberField
              label="fontSize"
              value={s.fontSize ?? 0}
              onChange={(v) =>
                setSpeakers(
                  config.speakers.map((x, j) => (j === i ? update(x, { fontSize: v }) : x)),
                )
              }
              min={1}
            />
            <ColorField
              label="textColor"
              value={s.textColor ?? ""}
              onChange={(v) =>
                setSpeakers(
                  config.speakers.map((x, j) => (j === i ? update(x, { textColor: v }) : x)),
                )
              }
            />
          </div>
        ))}
        <button
          style={rowBtn}
          onClick={() =>
            setSpeakers([
              ...config.speakers,
              {
                id: `speaker${config.speakers.length + 1}`,
                name: "New Speaker",
                color: "#ffffff",
                avatar: "",
              },
            ])
          }
        >
          + Add Speaker
        </button>
      </Section>

      <Section title={`Tracks (${config.tracks.length})`}>
        {config.tracks.map((t, i) => (
          <div
            key={i}
            style={{ border: "1px solid #2a2f3a", borderRadius: 4, padding: 8, marginBottom: 8 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <strong>#{i + 1}</strong>
              <button
                style={rowBtn}
                onClick={() => setTracks(config.tracks.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </div>
            <SelectField
              label="speakerId"
              value={t.speakerId}
              onChange={(v) =>
                setTracks(config.tracks.map((x, j) => (j === i ? update(x, { speakerId: v }) : x)))
              }
              options={config.speakers.map((s) => ({ value: s.id, label: s.name || s.id }))}
            />
            <TextField
              label="file"
              value={t.file}
              onChange={(v) =>
                setTracks(config.tracks.map((x, j) => (j === i ? update(x, { file: v }) : x)))
              }
            />
            <NumberField
              label="gainDb"
              value={t.gainDb ?? 0}
              onChange={(v) =>
                setTracks(config.tracks.map((x, j) => (j === i ? update(x, { gainDb: v }) : x)))
              }
              step={0.5}
            />
          </div>
        ))}
        <button
          style={rowBtn}
          onClick={() =>
            setTracks([
              ...config.tracks,
              { speakerId: config.speakers[0]?.id ?? "", file: "" },
            ])
          }
        >
          + Add Track
        </button>
      </Section>

      <Section title={`Cues (${config.cues.length})`}>
        {config.cues.map((c, i) => (
          <div
            key={i}
            style={{ border: "1px solid #2a2f3a", borderRadius: 4, padding: 8, marginBottom: 8 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
              <strong>#{i + 1}</strong>
              <button
                style={rowBtn}
                onClick={() => setCues(config.cues.filter((_, j) => j !== i))}
              >
                Remove
              </button>
            </div>
            <NumberField
              label="start (s)"
              value={c.start}
              onChange={(v) => setCues(config.cues.map((x, j) => (j === i ? update(x, { start: v }) : x)))}
              min={0}
              step={0.1}
            />
            <NumberField
              label="end (s)"
              value={c.end}
              onChange={(v) => setCues(config.cues.map((x, j) => (j === i ? update(x, { end: v }) : x)))}
              min={0}
              step={0.1}
            />
            <SelectField
              label="speakerId"
              value={c.speakerId}
              onChange={(v) =>
                setCues(config.cues.map((x, j) => (j === i ? update(x, { speakerId: v }) : x)))
              }
              options={config.speakers.map((s) => ({ value: s.id, label: s.name || s.id }))}
            />
            <TextField
              label="text"
              value={c.text}
              onChange={(v) =>
                setCues(config.cues.map((x, j) => (j === i ? update(x, { text: v }) : x)))
              }
            />
          </div>
        ))}
        <button
          style={rowBtn}
          onClick={() =>
            setCues([
              ...config.cues,
              {
                start: 0,
                end: 1,
                speakerId: config.speakers[0]?.id ?? "",
                text: "",
              },
            ])
          }
        >
          + Add Cue
        </button>
      </Section>

      <Section title="Style">
        <SelectField
          label="layout"
          value={config.style.layout}
          onChange={(v) => setStyle("layout", v)}
          options={LAYOUT_OPTIONS}
        />
        <SelectField
          label="highlight"
          value={config.style.highlight}
          onChange={(v) => setStyle("highlight", v)}
          options={HIGHLIGHT_OPTIONS}
        />
        <SelectField
          label="caption"
          value={config.style.caption}
          onChange={(v) => setStyle("caption", v)}
          options={CAPTION_OPTIONS}
        />

        <div style={{ marginTop: 8, marginBottom: 4, fontSize: 12, opacity: 0.6 }}>
          background
        </div>
        <SelectField
          label="type"
          value={config.style.background.type}
          onChange={(v) => setBackground({ type: v })}
          options={BG_TYPE_OPTIONS}
        />
        {config.style.background.type === "solid" && (
          <ColorField
            label="color"
            value={config.style.background.color ?? ""}
            onChange={(v) => setBackground({ color: v })}
          />
        )}
        {config.style.background.type === "gradient" && (
          <>
            <ColorField
              label="colorFrom"
              value={config.style.background.colorFrom ?? ""}
              onChange={(v) => setBackground({ colorFrom: v })}
            />
            <ColorField
              label="colorTo"
              value={config.style.background.colorTo ?? ""}
              onChange={(v) => setBackground({ colorTo: v })}
            />
            <NumberField
              label="angle"
              value={config.style.background.angle ?? 0}
              onChange={(v) => setBackground({ angle: v })}
            />
          </>
        )}
        {config.style.background.type === "image" && (
          <>
            <TextField
              label="image"
              value={config.style.background.image ?? ""}
              onChange={(v) => setBackground({ image: v })}
            />
            <NumberField
              label="blur"
              value={config.style.background.blur ?? 0}
              onChange={(v) => setBackground({ blur: v })}
            />
            <NumberField
              label="dim"
              value={config.style.background.dim ?? 0}
              onChange={(v) => setBackground({ dim: v })}
              min={0}
              max={1}
              step={0.05}
            />
          </>
        )}
        {config.style.background.type === "noise" && (
          <NumberField
            label="noiseScale"
            value={config.style.background.noiseScale ?? 0}
            onChange={(v) => setBackground({ noiseScale: v })}
          />
        )}

        <div style={{ marginTop: 8, marginBottom: 4, fontSize: 12, opacity: 0.6 }}>
          waveform
        </div>
        <BoolField
          label="enabled"
          value={config.style.waveform.enabled}
          onChange={(v) => setWaveform({ enabled: v })}
        />
        <SelectField
          label="position"
          value={config.style.waveform.position}
          onChange={(v) => setWaveform({ position: v })}
          options={WAVEFORM_POS_OPTIONS}
        />
        <NumberField
          label="height"
          value={config.style.waveform.height}
          onChange={(v) => setWaveform({ height: v })}
          min={1}
        />
        <ColorField
          label="color"
          value={config.style.waveform.color}
          onChange={(v) => setWaveform({ color: v })}
        />
      </Section>

      <div
        style={{
          position: "sticky",
          bottom: 0,
          background: "#1a1d24",
          padding: "12px 0",
          display: "flex",
          gap: 8,
          borderTop: "1px solid #2a2f3a",
          marginTop: 12,
        }}
      >
        <button
          onClick={onExport}
          style={{ ...rowBtn, padding: "6px 12px", fontSize: 13 }}
        >
          Export JSON
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{ ...rowBtn, padding: "6px 12px", fontSize: 13 }}
        >
          Import JSON
        </button>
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
      {error && (
        <pre
          style={{
            color: "#ff6b6b",
            fontSize: 12,
            whiteSpace: "pre-wrap",
            marginTop: 8,
            maxHeight: 200,
            overflow: "auto",
          }}
        >
          {error}
        </pre>
      )}
    </div>
  );
};
