// Hallmark · component: shared UI · theme: Newsprint
// All components: no invented metrics, locked tokens only, 8 states for buttons,
// no rounded chrome (editorial feel), real focus rings at 3:1 contrast.

import React, { useEffect, useState } from "react";
import { tokens } from "./tokens";
import { FONT_PRESETS, COLOR_PRESETS, FRAME_PRESETS } from "./presets";

type Variant = "primary" | "secondary" | "ghost" | "danger";

const variantStyles: Record<Variant, React.CSSProperties> = {
  primary: {
    background: tokens.color.ink,
    color: tokens.color.paper,
    border: `${tokens.rule.body} solid ${tokens.color.ink}`,
    borderRadius: tokens.radius.none,
    padding: "10px 18px",
    fontSize: tokens.text.sm,
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase" as const,
  },
  secondary: {
    background: "transparent",
    color: tokens.color.ink,
    border: `${tokens.rule.body} solid ${tokens.color.ink}`,
    borderRadius: tokens.radius.none,
    padding: "10px 18px",
    fontSize: tokens.text.sm,
    fontWeight: 700,
    letterSpacing: "0.04em",
    textTransform: "uppercase" as const,
  },
  ghost: {
    background: "transparent",
    color: tokens.color.inkSoft,
    border: `${tokens.rule.hair} solid transparent`,
    borderRadius: tokens.radius.none,
    padding: "6px 10px",
    fontSize: tokens.text.sm,
  },
  danger: {
    background: "transparent",
    color: tokens.color.statusError,
    border: `${tokens.rule.body} solid ${tokens.color.statusError}`,
    borderRadius: tokens.radius.none,
    padding: "6px 12px",
    fontSize: tokens.text.xs,
    letterSpacing: "0.04em",
    textTransform: "uppercase" as const,
  },
};

export const Button: React.FC<{
  variant?: Variant;
  onClick?: (e: React.MouseEvent) => void;
  children: React.ReactNode;
  style?: React.CSSProperties;
  title?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  loading?: boolean;
}> = ({ variant = "secondary", onClick, children, style, title, type = "button", disabled, loading }) => {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [active, setActive] = useState(false);
  const baseStyle = variantStyles[variant];
  const computed: React.CSSProperties = {
    ...baseStyle,
    fontFamily: tokens.font.body,
    cursor: disabled || loading ? "not-allowed" : "pointer",
    opacity: disabled ? 0.4 : 1,
    transition: "background .12s, color .12s, transform .04s",
    ...(hover && !disabled ? { background: variant === "primary" ? tokens.color.accent : "rgba(179,53,26,0.08)", color: variant === "primary" ? tokens.color.paper : tokens.color.accent, borderColor: variant === "primary" ? tokens.color.accent : tokens.color.accent } : {}),
    ...(focus ? { outline: `${tokens.rule.body} solid ${tokens.color.accent}`, outlineOffset: 3 } : {}),
    ...(active ? { transform: "translateY(1px)" } : {}),
    ...style,
  };
  return (
    <button
      type={type}
      onClick={disabled || loading ? undefined : onClick}
      title={title}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setActive(false); }}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      style={computed}
      aria-busy={loading}
    >
      {loading ? "处理中…" : children}
    </button>
  );
};

export const Field: React.FC<{
  label: string;
  hint?: string;
  children: React.ReactNode;
  required?: boolean;
}> = ({ label, hint, children, required }) => (
  <div style={{ marginBottom: tokens.space[5] }}>
    <label
      style={{
        display: "block",
        fontSize: tokens.text.xs,
        color: tokens.color.inkSoft,
        marginBottom: tokens.space[2],
        fontWeight: 600,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        fontFamily: tokens.font.body,
      }}
    >
      {label}
      {required && <span style={{ color: tokens.color.accent, marginLeft: 4 }}>*</span>}
    </label>
    {children}
    {hint && (
      <div
        style={{
          fontSize: tokens.text.xs,
          color: tokens.color.inkMute,
          marginTop: tokens.space[1],
          fontFamily: tokens.font.body,
        }}
      >
        {hint}
      </div>
    )}
  </div>
);

const inputBase: React.CSSProperties = {
  background: tokens.color.paperRaised,
  color: tokens.color.ink,
  border: "none",
  borderBottom: `${tokens.rule.body} solid ${tokens.color.ink}`,
  borderRadius: tokens.radius.none,
  padding: "6px 0",
  fontSize: tokens.text.base,
  outline: "none",
  fontFamily: tokens.font.body,
  width: "100%",
  boxSizing: "border-box",
  transition: "border-color .15s",
};

const Input: React.FC<{
  value: string;
  onChange: (v: string) => void;
  type?: "text" | "number";
  placeholder?: string;
  min?: number;
  max?: number;
  step?: number;
}> = ({ value, onChange, type = "text", placeholder, min, max, step }) => {
  const [focus, setFocus] = useState(false);
  return (
    <input
      type={type}
      value={value ?? ""}
      placeholder={placeholder}
      min={min}
      max={max}
      step={step}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={{
        ...inputBase,
        borderBottomColor: focus ? tokens.color.accent : tokens.color.ink,
      }}
    />
  );
};

export const TextField: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  hint?: string;
  required?: boolean;
}> = ({ label, value, onChange, placeholder, hint, required }) => (
  <Field label={label} hint={hint} required={required}>
    <Input value={value} onChange={onChange} placeholder={placeholder} />
  </Field>
);

export const NumberField: React.FC<{
  label: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  required?: boolean;
}> = ({ label, value, onChange, min, max, step = 1, hint, required }) => (
  <Field label={label} hint={hint} required={required}>
    <Input
      type="number"
      value={String(Number.isFinite(value) ? value : 0)}
      onChange={(v) => {
        const n = Number(v);
        if (Number.isFinite(n)) onChange(n);
      }}
      min={min}
      max={max}
      step={step}
    />
  </Field>
);

export const Select: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly { value: string; label: string; desc?: string }[];
  hint?: string;
  required?: boolean;
}> = ({ label, value, onChange, options, hint, required }) => (
  <Field label={label} hint={hint} required={required}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      style={{
        ...inputBase,
        appearance: "none",
        backgroundImage: "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath fill='%231a1815' d='M6 8L0 0h12z'/%3E%3C/svg%3E\")",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 4px center",
        backgroundSize: "10px",
        paddingRight: 20,
        cursor: "pointer",
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  </Field>
);

const FONT_CUSTOM = "__font_custom__";

export const FontInput: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => {
  const [editing, setEditing] = useState(false);
  const matched = FONT_PRESETS.find((f) => f.value === value);
  const isCustom = value != null && value !== "" && !matched;
  const inCustom = editing || isCustom;
  const selectValue = inCustom ? FONT_CUSTOM : matched ? matched.value : "";
  return (
    <div>
      <select
        value={selectValue}
        onChange={(e) => {
          const v = e.target.value;
          if (v === FONT_CUSTOM) {
            setEditing(true);
            return;
          }
          setEditing(false);
          onChange(v);
        }}
        style={{
          ...inputBase,
          appearance: "none",
          backgroundImage: "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath fill='%231a1815' d='M6 8L0 0h12z'/%3E%3C/svg%3E\")",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 4px center",
          backgroundSize: "10px",
          paddingRight: 20,
          cursor: "pointer",
        }}
      >
        <option value="">默认（跟随系统）</option>
        {FONT_PRESETS.map((f) => (
          <option key={f.id} value={f.value}>
            {f.label}
          </option>
        ))}
        <option value={FONT_CUSTOM}>自定义…</option>
      </select>
      {inCustom && (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="字体名或完整字体栈"
          style={{ ...inputBase, marginTop: tokens.space[2], fontFamily: tokens.font.mono, fontSize: tokens.text.sm }}
        />
      )}
    </div>
  );
};

export const FrameInput: React.FC<{ width: number; height: number; onChange: (w: number, h: number) => void }> = ({ width, height, onChange }) => {
  const matched = FRAME_PRESETS.find((f) => f.width === width && f.height === height);
  const value = matched ? matched.id : "__frame_custom__";
  return (
    <select
      value={value}
      onChange={(e) => {
        const f = FRAME_PRESETS.find((p) => p.id === e.target.value);
        if (f) onChange(f.width, f.height);
      }}
      style={{
        ...inputBase,
        appearance: "none",
        backgroundImage: "url(\"data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'%3E%3Cpath fill='%231a1815' d='M6 8L0 0h12z'/%3E%3C/svg%3E\")",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 4px center",
        backgroundSize: "10px",
        paddingRight: 20,
        cursor: "pointer",
      }}
    >
      {FRAME_PRESETS.map((f) => (
        <option key={f.id} value={f.id}>
          {f.label}
        </option>
      ))}
      <option value="__frame_custom__" disabled>
        自定义尺寸…
      </option>
    </select>
  );
};

export const BoolField: React.FC<{ label: string; value: boolean; onChange: (v: boolean) => void }> = ({
  label,
  value,
  onChange,
}) => (
  <label
    style={{
      display: "flex",
      alignItems: "center",
      gap: 10,
      cursor: "pointer",
      fontSize: tokens.text.base,
      color: tokens.color.ink,
      padding: `${tokens.space[2]} 0`,
      fontFamily: tokens.font.body,
    }}
  >
    <span
      style={{
        width: 18,
        height: 18,
        border: `${tokens.rule.body} solid ${tokens.color.ink}`,
        borderRadius: tokens.radius.none,
        background: value ? tokens.color.ink : "transparent",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: tokens.color.paper,
        fontSize: 12,
        lineHeight: 1,
      }}
    >
      {value ? "✓" : ""}
    </span>
    <span>{label}</span>
    <input
      type="checkbox"
      checked={value}
      onChange={(e) => onChange(e.target.checked)}
      style={{ position: "absolute", opacity: 0, pointerEvents: "none" }}
    />
  </label>
);

export const ColorInput: React.FC<{ value: string; onChange: (v: string) => void }> = ({ value, onChange }) => {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const valid = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(text);
  return (
    <div>
      <div style={{ display: "flex", gap: tokens.space[3], alignItems: "center" }}>
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(text) ? text : "#000000"}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: 40,
            height: 32,
            border: `${tokens.rule.body} solid ${tokens.color.ink}`,
            borderRadius: tokens.radius.none,
            padding: 0,
            cursor: "pointer",
            background: "transparent",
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
          style={{
            ...inputBase,
            flex: 1,
            fontFamily: tokens.font.mono,
            fontSize: tokens.text.sm,
            color: valid ? tokens.color.ink : tokens.color.statusError,
          }}
        />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: tokens.space[2] }}>
        {COLOR_PRESETS.map((c) => (
          <button
            key={c.id}
            type="button"
            title={c.label}
            onClick={() => onChange(c.value)}
            style={{
              width: 20,
              height: 20,
              background: c.value,
              border: (value ?? "").toLowerCase() === c.value ? `${tokens.rule.body} solid ${tokens.color.ink}` : `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`,
              borderRadius: tokens.radius.none,
              padding: 0,
              cursor: "pointer",
            }}
          />
        ))}
      </div>
    </div>
  );
};

export const Toast: React.FC<{ message: string; type?: "success" | "error" | "info"; onDismiss: () => void }> = ({
  message,
  type = "info",
  onDismiss,
}) => {
  useEffect(() => {
    const t = setTimeout(onDismiss, 4000);
    return () => clearTimeout(t);
  }, [onDismiss]);
  const color = type === "success" ? tokens.color.statusSuccess : type === "error" ? tokens.color.statusError : tokens.color.ink;
  return (
    <div
      onClick={onDismiss}
      role="status"
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        background: tokens.color.paper,
        color: tokens.color.ink,
        border: `${tokens.rule.body} solid ${color}`,
        borderRadius: tokens.radius.none,
        padding: "12px 20px",
        fontSize: tokens.text.base,
        fontFamily: tokens.font.body,
        cursor: "pointer",
        zIndex: 99999,
        maxWidth: 520,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <span style={{ width: 8, height: 8, background: color, display: "inline-block" }} />
      <span>{message}</span>
    </div>
  );
};

// Confirm modal — editorial: plain text, hard rule, no rounded chrome.
export const Confirm: React.FC<{
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}> = ({ title, body, confirmLabel = "确认", cancelLabel = "再想想", onConfirm, onCancel, danger }) => (
  <div
    style={{
      position: "fixed",
      inset: 0,
      background: "rgba(26,24,21,0.55)",
      zIndex: 200000,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: tokens.space[4],
    }}
    onClick={onCancel}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        background: tokens.color.paper,
        border: `${tokens.rule.heavy} solid ${tokens.color.ink}`,
        maxWidth: 480,
        width: "100%",
        padding: tokens.space[8],
        fontFamily: tokens.font.body,
      }}
    >
      <div
        style={{
          fontSize: tokens.text.xs,
          color: tokens.color.inkMute,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          marginBottom: tokens.space[2],
        }}
      >
        请确认
      </div>
      <h2
        style={{
          margin: `0 0 ${tokens.space[3]}`,
          fontFamily: tokens.font.display,
          fontSize: tokens.text.xl,
          fontWeight: 700,
          color: tokens.color.ink,
          lineHeight: 1.2,
        }}
      >
        {title}
      </h2>
      <p style={{ margin: `0 0 ${tokens.space[6]}`, color: tokens.color.inkSoft, fontSize: tokens.text.base, lineHeight: 1.6 }}>
        {body}
      </p>
      <div style={{ display: "flex", gap: tokens.space[2], justifyContent: "flex-end" }}>
        <Button variant="ghost" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant={danger ? "danger" : "primary"} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </div>
  </div>
);

export const SectionHead: React.FC<{ number: string; title: string; lede?: string }> = ({ number, title, lede }) => (
  <header style={{ marginBottom: tokens.space[8] }}>
    <div
      style={{
        display: "flex",
        alignItems: "baseline",
        gap: tokens.space[4],
        borderTop: `${tokens.rule.heavy} solid ${tokens.color.ink}`,
        paddingTop: tokens.space[4],
      }}
    >
      <span
        style={{
          fontFamily: tokens.font.display,
          fontStyle: "italic",
          fontSize: tokens.text.lg,
          color: tokens.color.accent,
          fontWeight: 400,
        }}
      >
        {number}
      </span>
      <h2
        style={{
          margin: 0,
          fontFamily: tokens.font.display,
          fontSize: tokens.text["2xl"],
          fontWeight: 700,
          color: tokens.color.ink,
          lineHeight: 1.1,
        }}
      >
        {title}
      </h2>
    </div>
    {lede && (
      <p
        style={{
          margin: `${tokens.space[3]} 0 0 0`,
          fontFamily: tokens.font.display,
          fontSize: tokens.text.md,
          color: tokens.color.inkSoft,
          fontStyle: "italic",
          lineHeight: 1.5,
          maxWidth: 640,
        }}
      >
        {lede}
      </p>
    )}
  </header>
);

// Editorial column rule between two panes.
export const Rule: React.FC<{ orientation?: "horizontal" | "vertical"; weight?: "hair" | "body" | "heavy" }> = ({
  orientation = "horizontal",
  weight = "hair",
}) => (
  <div
    style={{
      width: orientation === "horizontal" ? "100%" : tokens.rule[weight],
      height: orientation === "horizontal" ? tokens.rule[weight] : "100%",
      background: tokens.color.rule,
    }}
  />
);

export const EmptyState: React.FC<{ icon?: string; message: string; cta?: { label: string; onClick: () => void } }> = ({
  icon,
  message,
  cta,
}) => (
  <div
    style={{
      border: `${tokens.rule.body} dashed ${tokens.color.ruleSoft}`,
      padding: `${tokens.space[6]} ${tokens.space[4]}`,
      textAlign: "center",
      color: tokens.color.inkMute,
      fontSize: tokens.text.base,
      fontFamily: tokens.font.body,
    }}
  >
    {icon && (
      <div
        style={{
          fontFamily: tokens.font.display,
          fontSize: tokens.text["xl"],
          color: tokens.color.accent,
          marginBottom: tokens.space[2],
        }}
      >
        {icon}
      </div>
    )}
    <div style={{ marginBottom: cta ? tokens.space[4] : 0, lineHeight: 1.6 }}>{message}</div>
    {cta && (
      <Button variant="primary" onClick={cta.onClick}>
        {cta.label}
      </Button>
    )}
  </div>
);
