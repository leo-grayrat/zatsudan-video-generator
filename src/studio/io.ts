import { episodeSchema } from "../schema/episodeSchema";
import type { EpisodeConfig } from "../types";

export function exportConfigToJson(config: EpisodeConfig): string {
  return JSON.stringify(config, null, 2);
}

export function importConfigFromJson(text: string): EpisodeConfig {
  const parsed = JSON.parse(text);
  const result = episodeSchema.safeParse(parsed);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join(".") || "<root>"}: ${i.message}`)
      .join("\n");
    throw new Error(`Invalid EpisodeConfig:\n${issues}`);
  }
  return result.data as EpisodeConfig;
}
