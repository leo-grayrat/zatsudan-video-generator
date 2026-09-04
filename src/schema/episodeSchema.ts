import { z } from "zod";

export const speakerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  color: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "color must be hex"),
  glowColor: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/).optional(),
  avatar: z.string().min(1),
  fontFamily: z.string().optional(),
  fontSize: z.number().int().positive().optional(),
  textColor: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/).optional(),
});

export const trackSchema = z.object({
  speakerId: z.string().min(1),
  file: z.string().min(1),
  gainDb: z.number().optional(),
});

export const cueSchema = z.object({
  start: z.number().nonnegative(),
  end: z.number().nonnegative(),
  speakerId: z.string().min(1),
  text: z.string(),
}).refine((c) => c.end >= c.start, { message: "cue.end must be >= cue.start" });

export const backgroundSchema = z.object({
  type: z.enum(["solid", "gradient", "image", "noise"]),
  color: z.string().optional(),
  colorFrom: z.string().optional(),
  colorTo: z.string().optional(),
  angle: z.number().optional(),
  image: z.string().optional(),
  blur: z.number().optional(),
  dim: z.number().min(0).max(1).optional(),
  noiseScale: z.number().optional(),
});

export const waveformSchema = z.object({
  enabled: z.boolean(),
  position: z.enum(["underAvatar", "aboveCaption", "off"]),
  height: z.number().int().positive(),
  color: z.string(),
  shape: z.enum(["bars", "mirror"]).optional(),
});

export const captionOverridesSchema = z.object({
  fontSize: z.number().int().positive().optional(),
  fontWeight: z.number().int().positive().optional(),
  lineHeight: z.number().positive().optional(),
  textColor: z.string().regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/).optional(),
  bottom: z.number().nonnegative().optional(),
  marginX: z.number().min(0).max(0.5).optional(),
  padding: z.string().optional(),
  borderRadius: z.number().nonnegative().optional(),
  nameFontSize: z.number().int().positive().optional(),
  nameBoxWidth: z.number().positive().optional(),
  boxHeight: z.number().positive().optional(),
  enterSeconds: z.number().nonnegative().optional(),
  leaveSeconds: z.number().nonnegative().optional(),
});

export const highlightOverridesSchema = z.object({
  inactiveScale: z.number().min(0).max(2).optional(),
  inactiveBrightness: z.number().min(0).max(2).optional(),
  inactiveSaturation: z.number().min(0).max(2).optional(),
  inactiveOpacity: z.number().min(0).max(1).optional(),
  inactiveGrayscale: z.number().min(0).max(1).optional(),
  glowBlur: z.number().nonnegative().optional(),
  glowSpread: z.number().nonnegative().optional(),
  ringWidth: z.number().nonnegative().optional(),
  transitionSeconds: z.number().nonnegative().optional(),
});

export const layoutOverridesSchema = z.object({
  sizeCap: z.number().positive().optional(),
  sizeFactor: z.number().positive().optional(),
  hostSize: z.number().positive().optional(),
  guestSize: z.number().positive().optional(),
  centerYRatio: z.number().min(0).max(2).optional(),
  centerXRatio: z.number().min(0).max(1).optional(),
  hostYRatio: z.number().min(0).max(2).optional(),
  guestYRatio: z.number().min(0).max(2).optional(),
  arcCenterY: z.number().min(0).max(3).optional(),
  arcRadiusX: z.number().positive().optional(),
  arcRadiusY: z.number().positive().optional(),
});

export const styleSchema = z.object({
  layout: z.enum(["horizontal", "vertical", "hostWithGuests", "arc"]),
  highlight: z.enum(["scaleBrightness", "glowDimOthers", "focusDimOthers"]),
  caption: z.enum(["bar", "named", "galgame", "center"]),
  background: backgroundSchema,
  waveform: waveformSchema,
  easing: z.enum(["standard", "linear", "soft", "snappy"]).optional(),
  captionOverrides: captionOverridesSchema.optional(),
  highlightOverrides: highlightOverridesSchema.optional(),
  layoutOverrides: layoutOverridesSchema.optional(),
});

export const metaSchema = z.object({
  title: z.string(),
  episodeNo: z.number().int().positive(),
  date: z.string(),
  fps: z.number().int().positive(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});

export const episodeSchema = z.object({
  meta: metaSchema,
  speakers: z.array(speakerSchema),
  tracks: z.array(trackSchema),
  cues: z.array(cueSchema),
  style: styleSchema,
});
