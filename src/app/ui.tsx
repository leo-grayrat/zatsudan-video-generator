import type { CSSProperties } from "react";
import React, { useState, useEffect } from "react";
import { tokens } from "./tokens";
import { STRINGS } from "./i18n";

type Variant = "primary" | "secondary" | "danger" | "ghost";

export const Button: React.FC<{
  variant?: Variant;
  onClick?: (e: React.MouseEvent) => void;
  children: React.ReactNode;
  style?: CSSProperties;
  title?: string;
  type?: "button" | "submit";
  disabled?: boolean;
}> = ({ variant = "secondary", onClick, children, style, title, type = "button", disabled }) => {
  const [hover, setHover] = useState(false);
  const baseStyle: CSSProperties = {
    background:
      variant === "primary"
        ? tokens.fg.accent
        : variant === "danger"
          ? "transparent"
          : variant === "ghost"
            ? "transparent"
            : tokens.bg.raised,
    color:
      variant === "primary"
        ? "#fff"
        : variant === "danger"
          ? tokens.status.error
          : variant === "ghost"
            ? tokens.fg.secondary
            : tokens.fg.primary,
    border:
      variant === "primary"
        ? "none"
        : variant === "danger"
          ? `1px solid ${tokens.status.error}`
          : variant === "ghost"
            ? "none"
            : `1px solid ${hover ? tokens.fg.accent : tokens.border.strong}`,
    borderRadius: tokens.radius.sm,
    padding: variant === "ghost" ? "6px 10px" : "8px 14px",
    fontSize: 13,
    fontWeight: variant === "primary" ? 600 : 500,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.4 : 1,
    transition: "background .12s, border-color .12s, color .12s, transform .08s",
    fontFamily: tokens.font.body,
    lineHeight: 1.2,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
  };
  return (
    <button
      type={type}
      onClick={disabled ? undefined : onClick}
      title={title}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ ...baseStyle, ...(hover && variant === "primary" ? { filter: "brightness(1.1)" } : {}), ...style }}
    >
      {children}
    </button>
  );
};

export const Field: React.FC<{
  label: string;
  hint?: string;
  children: React.ReactNode;
  required?: boolean;
}> = ({ label, hint, children, required }) => (
  <div style={{ marginBottom: tokens.space[4] }}>
    <label
      style={{
        display: "block",
        fontSize: 12,
        color: tokens.fg.secondary,
        marginBottom: 6,
        fontWeight: 500,
      }}
    >
      {label}
      {required && <span style={{ color: tokens.status.error, marginLeft: 4 }}>*</span>}
    </label>
    {children}
    {hint && (
      <div style={{ fontSize: 11, color: tokens.fg.muted, marginTop: 4 }}>{hint}</div>
    )}
  </div>
);

export const ColorInput: React.FC<{ value: string; onChange: (v: string) => void; placeholder?: string }> = ({
  value,
  onChange,
  placeholder = "#7c6cff",
}) => {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const isValid = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(text);
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <input
        type="color"
        value={/^#[0-9a-fA-F]{6}$/.test(text) ? text : "#7c6cff"}
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: "transparent",
          border: `1px solid ${tokens.border.subtle}`,
          borderRadius: 4,
          padding: 0,
          width: 36,
          height: 30,
          cursor: "pointer",
          flexShrink: 0,
        }}
      />
      <input
        type="text"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(e.target.value)) {
            onChange(e.target.value);
          }
        }}
        placeholder={placeholder}
        style={{
          flex: 1,
          fontFamily: tokens.font.mono,
          borderColor: !isValid ? tokens.status.warning : undefined,
        }}
      />
    </div>
  );
};

export const NumberInput: React.FC<{
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
}> = ({ value, onChange, min, max, step = 1 }) => (
  <input
    type="number"
    value={Number.isFinite(value) ? value : 0}
    min={min}
    max={max}
    step={step}
    onChange={(e) => {
      const n = Number(e.target.value);
      if (Number.isFinite(n)) onChange(n);
    }}
  />
);

export const Select: React.FC<{
  value: string;
  onChange: (v: string) => void;
  options: readonly { value: string; label: string }[];
}> = ({ value, onChange, options }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)}>
    {options.map((o) => (
      <option key={o.value} value={o.value}>
        {o.label}
      </option>
    ))}
  </select>
);

export const Toast: React.FC<{
  message: string;
  type?: "success" | "error" | "info";
  onDismiss: () => void;
}> = ({ message, type = "info", onDismiss }) => {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [onDismiss]);
  const color = type === "success" ? tokens.status.success : type === "error" ? tokens.status.error : tokens.fg.accent;
  return (
    <div
      onClick={onDismiss}
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        background: tokens.bg.raised,
        color: tokens.fg.primary,
        border: `1px solid ${color}`,
        borderLeft: `3px solid ${color}`,
        borderRadius: tokens.radius.sm,
        padding: "10px 18px",
        fontSize: 13,
        cursor: "pointer",
        zIndex: 99999,
        boxShadow: tokens.shadow.md,
        maxWidth: 480,
        animation: "slideUp .2s ease",
      }}
    >
      {message}
    </div>
  );
};

export const SegmentedControl: React.FC<{
  value: string;
  onChange: (v: string) => void;
  options: readonly { value: string; label: string; desc?: string }[];
}> = ({ value, onChange, options }) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: `repeat(${options.length}, 1fr)`,
      gap: 8,
    }}
  >
    {options.map((o) => {
      const active = o.value === value;
      return (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          style={{
            background: active ? tokens.fg.accentSoft : tokens.bg.sunken,
            color: active ? tokens.fg.primary : tokens.fg.secondary,
            border: `1px solid ${active ? tokens.fg.accent : tokens.border.subtle}`,
            borderRadius: tokens.radius.sm,
            padding: "10px 8px",
            cursor: "pointer",
            textAlign: "left",
            transition: "all .12s",
            fontFamily: tokens.font.body,
          }}
        >
          <div style={{ fontSize: 13, fontWeight: active ? 600 : 500 }}>{o.label}</div>
          {o.desc && (
            <div style={{ fontSize: 11, color: active ? tokens.fg.primary : tokens.fg.muted, marginTop: 2 }}>
              {o.desc}
            </div>
          )}
        </button>
      );
    })}
  </div>
);

export const EmptyState: React.FC<{ icon?: string; message: string; cta?: { label: string; onClick: () => void } }> = ({
  icon = "📭",
  message,
  cta,
}) => (
  <div
    style={{
      border: `1px dashed ${tokens.border.strong}`,
      borderRadius: tokens.radius.md,
      padding: `${tokens.space[6]}px ${tokens.space[4]}px`,
      textAlign: "center",
      color: tokens.fg.muted,
      fontSize: 13,
      background: tokens.bg.sunken,
    }}
  >
    <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
    <div style={{ marginBottom: cta ? tokens.space[3] : 0, lineHeight: 1.6 }}>{message}</div>
    {cta && (
      <Button variant="primary" onClick={cta.onClick}>
        {cta.label}
      </Button>
    )}
  </div>
);

export const PRESETS: { id: string; label: string; desc: string; config: import("@/types").EpisodeConfig }[] = [
  {
    id: "default",
    label: STRINGS.style.presets.items[0]!.label,
    desc: STRINGS.style.presets.items[0]!.desc,
    config: {
      meta: { title: "未命名节目", episodeNo: 1, date: "", fps: 30, width: 1920, height: 1080 },
      speakers: [],
      tracks: [],
      cues: [],
      style: {
        layout: "horizontal",
        highlight: "scaleBrightness",
        caption: "bar",
        background: { type: "gradient", colorFrom: "#1a1d24", colorTo: "#2a2233", angle: 180 },
        waveform: { enabled: true, position: "aboveCaption", height: 60, color: "#ffffff" },
      },
    },
  },
  {
    id: "warm",
    label: STRINGS.style.presets.items[1]!.label,
    desc: STRINGS.style.presets.items[1]!.desc,
    config: {
      meta: { title: "未命名节目", episodeNo: 1, date: "", fps: 30, width: 1920, height: 1080 },
      speakers: [],
      tracks: [],
      cues: [],
      style: {
        layout: "horizontal",
        highlight: "glowDimOthers",
        caption: "named",
        background: { type: "gradient", colorFrom: "#3a1f1a", colorTo: "#5a2c1a", angle: 180 },
        waveform: { enabled: true, position: "underAvatar", height: 80, color: "#ffb380" },
      },
    },
  },
  {
    id: "fresh",
    label: STRINGS.style.presets.items[2]!.label,
    desc: STRINGS.style.presets.items[2]!.desc,
    config: {
      meta: { title: "未命名节目", episodeNo: 1, date: "", fps: 30, width: 1920, height: 1080 },
      speakers: [],
      tracks: [],
      cues: [],
      style: {
        layout: "arc",
        highlight: "scaleBrightness",
        caption: "bar",
        background: { type: "gradient", colorFrom: "#0a2a3a", colorTo: "#1a4a5a", angle: 200 },
        waveform: { enabled: false, position: "off", height: 50, color: "#7fe3dc" },
      },
    },
  },
  {
    id: "broadcast",
    label: STRINGS.style.presets.items[3]!.label,
    desc: STRINGS.style.presets.items[3]!.desc,
    config: {
      meta: { title: "未命名节目", episodeNo: 1, date: "", fps: 30, width: 1920, height: 1080 },
      speakers: [],
      tracks: [],
      cues: [],
      style: {
        layout: "hostWithGuests",
        highlight: "glowDimOthers",
        caption: "galgame",
        background: { type: "solid", color: "#000000" },
        waveform: { enabled: false, position: "off", height: 50, color: "#ffffff" },
      },
    },
  },
];
