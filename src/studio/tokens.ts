import type { CSSProperties } from "react";

export const tokens = {
  bg: {
    base: "#0e0f13",
    raised: "#16181f",
    sunken: "#0b0c10",
  },
  fg: {
    primary: "#e8eaed",
    secondary: "#aab0bb",
    muted: "#6b7280",
    accent: "#7c6cff",
  },
  border: {
    subtle: "#23262f",
    strong: "#34394a",
    focus: "#7c6cff",
  },
  status: {
    error: "#ff6b6b",
    warning: "#f5a623",
    success: "#3ecf8e",
  },
  fontSize: {
    xs: 11,
    sm: 12,
    md: 13,
    lg: 15,
    xl: 18,
  },
  space: {
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    6: 24,
    8: 32,
  },
  radius: {
    sm: 4,
    md: 8,
    lg: 12,
  },
  shadow: {
    sm: "0 1px 2px rgba(0,0,0,0.4)",
    md: "0 8px 24px rgba(0,0,0,0.45)",
  },
} as const;

export const inputBase: CSSProperties = {
  background: tokens.bg.sunken,
  color: tokens.fg.primary,
  border: `1px solid ${tokens.border.subtle}`,
  borderRadius: tokens.radius.sm,
  padding: "7px 10px",
  fontSize: tokens.fontSize.md,
  outline: "none",
  fontFamily: "inherit",
  transition: "border-color .15s ease, box-shadow .15s ease",
  width: "100%",
  boxSizing: "border-box",
};

export const inputFocusStyle: string = `:focus { border-color: ${tokens.border.focus}; box-shadow: 0 0 0 3px rgba(124,108,255,0.25); }`;

export const labelBase: CSSProperties = {
  fontSize: tokens.fontSize.sm,
  color: tokens.fg.secondary,
  marginBottom: 4,
  display: "block",
};

export const fieldRow: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
  marginBottom: tokens.space[2],
};

export const btnPrimary: CSSProperties = {
  background: tokens.fg.accent,
  color: "#fff",
  border: "none",
  borderRadius: tokens.radius.sm,
  padding: "7px 14px",
  fontSize: tokens.fontSize.md,
  fontWeight: 600,
  cursor: "pointer",
  fontFamily: "inherit",
};

export const btnSecondary: CSSProperties = {
  background: tokens.bg.raised,
  color: tokens.fg.primary,
  border: `1px solid ${tokens.border.strong}`,
  borderRadius: tokens.radius.sm,
  padding: "6px 12px",
  fontSize: tokens.fontSize.md,
  cursor: "pointer",
  fontFamily: "inherit",
};

export const btnDanger: CSSProperties = {
  background: "transparent",
  color: tokens.status.error,
  border: `1px solid ${tokens.status.error}`,
  borderRadius: tokens.radius.sm,
  padding: "6px 12px",
  fontSize: tokens.fontSize.md,
  cursor: "pointer",
  fontFamily: "inherit",
};

export const btnGhost: CSSProperties = {
  background: "transparent",
  color: tokens.fg.secondary,
  border: "none",
  padding: "6px 10px",
  fontSize: tokens.fontSize.md,
  cursor: "pointer",
  fontFamily: "inherit",
};
