export const tokens = {
  bg: {
    base: "#0e0f13",
    raised: "#16181f",
    sunken: "#0b0c10",
    hover: "#1c1f27",
  },
  fg: {
    primary: "#e8eaed",
    secondary: "#aab0bb",
    muted: "#6b7280",
    accent: "#7c6cff",
    accentSoft: "rgba(124,108,255,0.16)",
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
  space: { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32 },
  radius: { sm: 4, md: 8, lg: 12 },
  font: {
    body: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
    mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  },
  shadow: {
    sm: "0 1px 2px rgba(0,0,0,0.4)",
    md: "0 8px 24px rgba(0,0,0,0.45)",
  },
} as const;

export type Tokens = typeof tokens;
