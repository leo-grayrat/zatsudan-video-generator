import { z } from "zod";

// 简化的 EpisodeConfig（运行时），与 src/schema/episodeSchema.ts 保持字段一致
export const speakerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  color: z.string(),
  glowColor: z.string().optional(),
  avatar: z.string(),
  fontFamily: z.string().optional(),
  fontSize: z.number().optional(),
  textColor: z.string().optional(),
});

export const trackSchema = z.object({
  speakerId: z.string(),
  file: z.string(),
  gainDb: z.number().optional(),
});

export const cueSchema = z.object({
  start: z.number(),
  end: z.number(),
  speakerId: z.string(),
  text: z.string(),
});

export const backgroundSchema = z.object({
  type: z.enum(["solid", "gradient", "image", "noise"]),
  color: z.string().optional(),
  colorFrom: z.string().optional(),
  colorTo: z.string().optional(),
  angle: z.number().optional(),
  image: z.string().optional(),
  blur: z.number().optional(),
  dim: z.number().optional(),
  noiseScale: z.number().optional(),
});

export const waveformSchema = z.object({
  enabled: z.boolean(),
  position: z.enum(["underAvatar", "aboveCaption", "off"]),
  height: z.number(),
  color: z.string(),
});

export const styleSchema = z.object({
  layout: z.enum(["horizontal", "vertical", "hostWithGuests", "arc"]),
  highlight: z.enum(["scaleBrightness", "glowDimOthers"]),
  caption: z.enum(["bar", "named", "galgame"]),
  background: backgroundSchema,
  waveform: waveformSchema,
});

export const metaSchema = z.object({
  title: z.string(),
  episodeNo: z.number(),
  date: z.string(),
  fps: z.number(),
  width: z.number(),
  height: z.number(),
});

export const episodeSchema = z.object({
  meta: metaSchema,
  speakers: z.array(speakerSchema),
  tracks: z.array(trackSchema),
  cues: z.array(cueSchema),
  style: styleSchema,
});
