// Hallmark · macrostructure: Workbench · theme: Newsprint · tone: utilitarian editorial
// Paper band: light (#f6f4ee) · Display style: roman-serif (Source Serif 4) · Accent hue: warm red (#b3351a)
// Diversification: differs from prior v3 (dark · geometric-sans · cool violet) on all three axes.

export const tokens = {
  // OKLCH-derived; legacy hex retained for non-modern browsers
  color: {
    paper: "#f6f4ee",       // off-white newsprint
    paperRaised: "#ffffff",
    paperSunken: "#ece8de",
    ink: "#1a1815",         // near-black warm ink
    inkSoft: "#3a352d",
    inkMute: "#7a7163",
    rule: "#1a1815",        // hard rules
    ruleSoft: "#cdc6b6",
    accent: "#b3351a",      // warm newsprint red
    accentSoft: "#f0d9d1",
    statusError: "#a02b1a",
    statusSuccess: "#3d6b3c",
    statusWarning: "#a6711a",
  },
  // 2+1 font discipline: roman-serif display + sans body + mono for code/numerics
  font: {
    display: '"Source Serif 4", "Source Han Serif SC", "Songti SC", Georgia, serif',
    body: '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif',
    mono: 'ui-monospace, "SF Mono", "JetBrains Mono", Menlo, Consolas, monospace',
  },
  // 4pt spacing scale, semantic names
  space: {
    "1": "4px",
    "2": "8px",
    "3": "12px",
    "4": "16px",
    "5": "20px",
    "6": "24px",
    "8": "32px",
    "10": "40px",
    "12": "48px",
    "16": "64px",
  },
  // Type scale: 6 steps (per Hallmark typography.md)
  text: {
    "xs": "11px",
    "sm": "12px",
    "base": "14px",
    "md": "16px",
    "lg": "20px",
    "xl": "28px",
    "2xl": "40px",
    "3xl": "56px",
    "4xl": "72px",
  },
  // Hard rules, no rounded corners on chrome (this is editorial)
  radius: {
    none: "0px",
    sm: "2px",
    md: "4px",
  },
  rule: {
    hair: "1px",
    body: "2px",
    heavy: "3px",
  },
} as const;

export const STANDARD_EASE = [0.4, 0, 0.2, 1] as const;

export type Tokens = typeof tokens;
