import type {
  LayoutKind,
  HighlightKind,
  CaptionKind,
  LayoutOverrides,
  HighlightOverrides,
  CaptionOverrides,
  BackgroundConfig,
  WaveformConfig,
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

  { id: "focus-std", label: "聚焦·标准", desc: "说话人独占，其他人淡出", highlight: "focusDimOthers" },
  { id: "focus-strong", label: "聚焦·强", desc: "其他人几乎消失", highlight: "focusDimOthers", overrides: { inactiveOpacity: 0.08, inactiveGrayscale: 1 } },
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

  { id: "center-std", label: "居中大字·标准", desc: "台词居中，大字带阴影", caption: "center" },
  { id: "center-huge", label: "居中大字·超大", desc: "超大字号，适合短句", caption: "center", overrides: { fontSize: 84, nameFontSize: 40 } },
];

export interface BackgroundPreset {
  id: string;
  label: string;
  desc: string;
  background: BackgroundConfig;
}

export interface WaveformPreset {
  id: string;
  label: string;
  desc: string;
  waveform: WaveformConfig;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  { id: "bg-black", label: "纯黑", desc: "高对比黑底", background: { type: "solid", color: "#000000" } },
  { id: "bg-paper", label: "纸张米白", desc: "暖米白底", background: { type: "solid", color: "#f6f4ee" } },
  { id: "bg-ink", label: "暖墨黑", desc: "近黑暖墨色", background: { type: "solid", color: "#1a1815" } },
  { id: "bg-image", label: "静态图", desc: "自选背景图", background: { type: "image", image: "", blur: 0, dim: 0.4 } },
  { id: "bg-warm", label: "暖橙渐变", desc: "暖橙到棕", background: { type: "gradient", colorFrom: "#3a1f1a", colorTo: "#5a2c1a", angle: 180 } },
  { id: "bg-fresh", label: "青蓝渐变", desc: "青到蓝", background: { type: "gradient", colorFrom: "#0a2a3a", colorTo: "#1a4a5a", angle: 200 } },
  { id: "bg-violet", label: "暗紫渐变", desc: "深蓝到紫", background: { type: "gradient", colorFrom: "#1a1d24", colorTo: "#2a2233", angle: 180 } },
  { id: "bg-ember", label: "红黑余烬", desc: "暗红到黑", background: { type: "gradient", colorFrom: "#2a0a0a", colorTo: "#000000", angle: 180 } },
  { id: "bg-sunset", label: "暮色橙", desc: "橙红到暗紫", background: { type: "gradient", colorFrom: "#5a2c1a", colorTo: "#2a1433", angle: 210 } },
  { id: "bg-coolgray", label: "冷灰渐变", desc: "灰蓝到深灰", background: { type: "gradient", colorFrom: "#2a3038", colorTo: "#12151a", angle: 180 } },
  { id: "bg-noise-dark", label: "深色噪点", desc: "颗粒感黑底", background: { type: "noise", color: "#1a1815", noiseScale: 40 } },
  { id: "bg-noise-light", label: "浅色噪点", desc: "颗粒感米白", background: { type: "noise", color: "#f0ece0", noiseScale: 30 } },
];

export const WAVEFORM_PRESETS: WaveformPreset[] = [
  { id: "wf-off", label: "关闭", desc: "不显示波形", waveform: { enabled: false, position: "off", height: 50, color: "#ffffff" } },
  { id: "wf-avatar-white", label: "头像下方·白", desc: "白色波形", waveform: { enabled: true, position: "underAvatar", height: 60, color: "#ffffff" } },
  { id: "wf-caption-white", label: "字幕上方·白", desc: "白色波形", waveform: { enabled: true, position: "aboveCaption", height: 60, color: "#ffffff" } },
  { id: "wf-avatar-warm", label: "头像下方·暖橙", desc: "暖橙波形", waveform: { enabled: true, position: "underAvatar", height: 80, color: "#ffb380" } },
  { id: "wf-caption-teal", label: "字幕上方·青", desc: "青色波形", waveform: { enabled: true, position: "aboveCaption", height: 50, color: "#7fe3dc" } },
  { id: "wf-avatar-green", label: "头像下方·绿", desc: "绿色波形", waveform: { enabled: true, position: "underAvatar", height: 40, color: "#3ecf8e" } },

  { id: "wf-mirror-white", label: "对称镜像·白", desc: "中心对称白色波形", waveform: { enabled: true, position: "underAvatar", height: 60, color: "#ffffff", shape: "mirror" } },
  { id: "wf-mirror-teal", label: "对称镜像·青", desc: "中心对称青色波形", waveform: { enabled: true, position: "aboveCaption", height: 50, color: "#7fe3dc", shape: "mirror" } },
];

export interface FontPreset {
  id: string;
  label: string;
  value: string;
}

export const FONT_PRESETS: FontPreset[] = [
  { id: "noto-sans", label: "思源黑体 · Noto Sans CJK", value: '"Noto Sans CJK SC", "Source Han Sans SC", sans-serif' },
  { id: "source-han-sans", label: "思源黑体 · Source Han Sans", value: '"Source Han Sans SC", "Noto Sans CJK SC", sans-serif' },
  { id: "pingfang", label: "苹方 · PingFang SC", value: '"PingFang SC", "Noto Sans CJK SC", sans-serif' },
  { id: "yahei", label: "微软雅黑 · Microsoft YaHei", value: '"Microsoft YaHei", "PingFang SC", sans-serif' },
  { id: "source-han-serif", label: "思源宋体 · Source Han Serif", value: '"Source Han Serif SC", "Noto Serif CJK SC", serif' },
  { id: "songti", label: "宋体 · Songti SC", value: '"Songti SC", "SimSun", serif' },
  { id: "kaiti", label: "楷体 · Kaiti SC", value: '"Kaiti SC", "STKaiti", "KaiTi", serif' },
  { id: "jetbrains-mono", label: "等宽 · JetBrains Mono", value: '"JetBrains Mono", "SF Mono", Menlo, monospace' },
];

export interface ColorPreset {
  id: string;
  label: string;
  value: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  { id: "warm-red", label: "暖红", value: "#b3351a" },
  { id: "forest", label: "森林绿", value: "#3d6b3c" },
  { id: "ochre", label: "赭黄", value: "#a6711a" },
  { id: "ink", label: "暖黑", value: "#1a1815" },
  { id: "violet", label: "紫藤", value: "#5a3d6b" },
  { id: "teal", label: "青蓝", value: "#1a4a5a" },
  { id: "coral", label: "珊瑚橙", value: "#d96b4a" },
  { id: "amber", label: "琥珀金", value: "#d9a441" },
  { id: "olive", label: "橄榄绿", value: "#7a8c3c" },
  { id: "mint", label: "薄荷青", value: "#3d8c7a" },
  { id: "sky", label: "天蓝", value: "#4a7fb5" },
  { id: "rose", label: "玫粉", value: "#c2527a" },
];

export interface FramePreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

export const FRAME_PRESETS: FramePreset[] = [
  { id: "hd-16x9", label: "横屏 1080p · 16:9", width: 1920, height: 1080 },
  { id: "hd-9x16", label: "竖屏 1080p · 9:16", width: 1080, height: 1920 },
  { id: "square", label: "方形 · 1:1", width: 1080, height: 1080 },
  { id: "hd-4x3", label: "经典 · 4:3", width: 1440, height: 1080 },
  { id: "hd-720", label: "横屏 720p · 16:9", width: 1280, height: 720 },
  { id: "uhd", label: "横屏 4K · 16:9", width: 3840, height: 2160 },
];