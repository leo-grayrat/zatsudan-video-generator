export const FPS = 30;
export const DEFAULT_W = 1920;
export const DEFAULT_H = 1080;

export const STANDARD_EASE: [number, number, number, number] = [0.4, 0, 0.2, 1];

export type EasePresetId = "standard" | "linear" | "soft" | "snappy";

export const EASE_CURVES: Record<EasePresetId, [number, number, number, number]> = {
  standard: [0.4, 0, 0.2, 1],
  linear: [0, 0, 1, 1],
  soft: [0.25, 0.1, 0.25, 1],
  snappy: [0.2, 0.8, 0.2, 1],
};

export type LayoutKind = "horizontal" | "vertical" | "hostWithGuests" | "arc";
export type HighlightKind = "scaleBrightness" | "glowDimOthers" | "focusDimOthers";
export type CaptionKind = "bar" | "named" | "galgame" | "center";
export type BackgroundType = "solid" | "gradient" | "image" | "noise";
export type WaveformPosition = "underAvatar" | "aboveCaption" | "off";
export type WaveformShape = "bars" | "mirror";

export interface Speaker {
  id: string;
  name: string;
  color: string;
  glowColor?: string;
  avatar: string;
  fontFamily?: string;
  fontSize?: number;
  textColor?: string;
}

export interface Track {
  speakerId: string;
  file: string;
  gainDb?: number;
}

export interface Cue {
  start: number;
  end: number;
  speakerId: string;
  text: string;
}

export interface BackgroundConfig {
  type: BackgroundType;
  color?: string;
  colorFrom?: string;
  colorTo?: string;
  angle?: number;
  image?: string;
  blur?: number;
  dim?: number;
  noiseScale?: number;
}

export interface WaveformConfig {
  enabled: boolean;
  position: WaveformPosition;
  height: number;
  color: string;
  shape?: WaveformShape;
}

export interface CaptionOverrides {
  fontSize?: number;
  fontWeight?: number;
  lineHeight?: number;
  textColor?: string;
  bottom?: number;
  marginX?: number;
  padding?: string;
  borderRadius?: number;
  nameFontSize?: number;
  nameBoxWidth?: number;
  boxHeight?: number;
  enterSeconds?: number;
  leaveSeconds?: number;
}

export interface HighlightOverrides {
  inactiveScale?: number;
  inactiveBrightness?: number;
  inactiveSaturation?: number;
  inactiveOpacity?: number;
  inactiveGrayscale?: number;
  glowBlur?: number;
  glowSpread?: number;
  ringWidth?: number;
  transitionSeconds?: number;
}

export interface LayoutOverrides {
  sizeCap?: number;
  sizeFactor?: number;
  hostSize?: number;
  guestSize?: number;
  centerYRatio?: number;
  centerXRatio?: number;
  hostYRatio?: number;
  guestYRatio?: number;
  arcCenterY?: number;
  arcRadiusX?: number;
  arcRadiusY?: number;
}

export interface StyleConfig {
  layout: LayoutKind;
  highlight: HighlightKind;
  caption: CaptionKind;
  background: BackgroundConfig;
  waveform: WaveformConfig;
  easing?: EasePresetId;
  captionOverrides?: CaptionOverrides;
  highlightOverrides?: HighlightOverrides;
  layoutOverrides?: LayoutOverrides;
}

export interface EpisodeMeta {
  title: string;
  episodeNo: number;
  date: string;
  fps: number;
  width: number;
  height: number;
}

export interface EpisodeConfig {
  meta: EpisodeMeta;
  speakers: Speaker[];
  tracks: Track[];
  cues: Cue[];
  style: StyleConfig;
}
