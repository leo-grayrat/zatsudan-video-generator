import type {
  LayoutKind,
  HighlightKind,
  CaptionKind,
  LayoutOverrides,
  HighlightOverrides,
  CaptionOverrides,
} from "../types";

export interface LayoutPreset {
  id: string;
  label: string;
  desc: string;
  layout: LayoutKind;
  overrides?: LayoutOverrides;
}

export interface HighlightPreset {
  id: string;
  label: string;
  desc: string;
  highlight: HighlightKind;
  overrides?: HighlightOverrides;
}

export interface CaptionPreset {
  id: string;
  label: string;
  desc: string;
  caption: CaptionKind;
  overrides?: CaptionOverrides;
}

export const LAYOUT_PRESETS: LayoutPreset[] = [
  { id: "h-std", label: "水平·标准", desc: "头像一字排开，均衡居中", layout: "horizontal" },
  { id: "h-big", label: "水平·大头像", desc: "头像更大，撑满画面", layout: "horizontal", overrides: { sizeCap: 380, sizeFactor: 1.35 } },
  { id: "h-small", label: "水平·小头像·压低", desc: "头像偏小，位置靠下", layout: "horizontal", overrides: { sizeCap: 170, sizeFactor: 2.2, centerYRatio: 0.5 } },
  { id: "h-tight", label: "水平·紧凑全宽", desc: "间距更紧，横向铺满", layout: "horizontal", overrides: { sizeFactor: 1.15, sizeCap: 320, centerYRatio: 0.28 } },

  { id: "v-left", label: "垂直·左列", desc: "头像靠左上下排列", layout: "vertical" },
  { id: "v-center", label: "垂直·居中列", desc: "头像居中的竖排", layout: "vertical", overrides: { centerXRatio: 0.5 } },
  { id: "v-right", label: "垂直·右列", desc: "头像靠右上下排列", layout: "vertical", overrides: { centerXRatio: 0.82 } },

  { id: "host-std", label: "主C+副·标准", desc: "主咖居中，嘉宾居下", layout: "hostWithGuests" },
  { id: "host-big", label: "主C+副·主咖突出", desc: "主咖更大更高，嘉宾收紧", layout: "hostWithGuests", overrides: { hostSize: 420, guestSize: 150, hostYRatio: 0.24, guestYRatio: 0.6 } },

  { id: "arc-std", label: "弧形·标准", desc: "头像按上弧展开", layout: "arc" },
  { id: "arc-wide", label: "弧形·宽展开", desc: "更大半径，横向铺开", layout: "arc", overrides: { arcRadiusX: 0.72, arcRadiusY: 0.9, arcCenterY: 1.0, sizeCap: 260 } },
  { id: "arc-tall", label: "弧形·高耸", desc: "小半径，向上收拢", layout: "arc", overrides: { arcRadiusX: 0.3, arcRadiusY: 0.55, arcCenterY: 1.4 } },
];

export const HIGHLIGHT_PRESETS: HighlightPreset[] = [
  { id: "sb-std", label: "缩放提亮·标准", desc: "说话人放大，其他人变暗", highlight: "scaleBrightness" },
  { id: "sb-strong", label: "缩放提亮·强烈对比", desc: "缩小与压暗更狠", highlight: "scaleBrightness", overrides: { inactiveScale: 0.72, inactiveBrightness: 0.35, inactiveSaturation: 0.3 } },
  { id: "sb-soft", label: "缩放提亮·柔和", desc: "轻微缩放、几乎不提亮", highlight: "scaleBrightness", overrides: { inactiveScale: 0.92, inactiveBrightness: 0.8, inactiveSaturation: 0.85 } },

  { id: "glow-std", label: "发光调暗·标准", desc: "说话人带彩色光环", highlight: "glowDimOthers" },
  { id: "glow-neon", label: "发光·霓虹", desc: "大范围强光晕", highlight: "glowDimOthers", overrides: { glowBlur: 60, glowSpread: 18, ringWidth: 6, inactiveOpacity: 0.45 } },
  { id: "glow-subtle", label: "发光·淡描边", desc: "细描边、轻微去色", highlight: "glowDimOthers", overrides: { glowBlur: 14, glowSpread: 2, ringWidth: 2, inactiveOpacity: 0.7, inactiveGrayscale: 0.6 } },
];

export const CAPTION_PRESETS: CaptionPreset[] = [
  { id: "bar-std", label: "底栏彩色条·标准", desc: "经典电台底栏字幕", caption: "bar" },
  { id: "bar-big", label: "底栏·大字", desc: "字号更大、更靠下", caption: "bar", overrides: { fontSize: 60, bottom: 64, padding: "24px 44px" } },
  { id: "bar-tight", label: "底栏·窄条悬浮", desc: "小字窄条、贴近下缘", caption: "bar", overrides: { fontSize: 34, bottom: 24, padding: "12px 24px", borderRadius: 8, marginX: 0.16 } },

  { id: "named-std", label: "姓名+台词·标准", desc: "上姓名标、下台词", caption: "named" },
  { id: "named-big", label: "姓名+台词·大号", desc: "大字号、更靠上", caption: "named", overrides: { fontSize: 54, nameFontSize: 32, bottom: 72 } },

  { id: "gal-std", label: "Galgame·标准", desc: "左侧姓名框+右侧台词", caption: "galgame" },
  { id: "gal-wide", label: "Galgame·宽底栏", desc: "更高的底栏与姓名框", caption: "galgame", overrides: { boxHeight: 300, nameBoxWidth: 340, fontSize: 44 } },
  { id: "gal-compact", label: "Galgame·紧凑", desc: "小巧底栏、贴近下缘", caption: "galgame", overrides: { boxHeight: 160, nameBoxWidth: 200, fontSize: 32, bottom: 24 } },
];