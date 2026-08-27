import type { EpisodeConfig } from "../types";
import { episodeSchema } from "../schema/episodeSchema";
import exampleJson from "../../examples/episode.example.json";

export function loadExample(): EpisodeConfig {
  const result = episodeSchema.safeParse(exampleJson);
  if (!result.success) {
    const issues = result.error.issues.map((i) => `${i.path.join(".") || "<root>"}: ${i.message}`).join("\n");
    throw new Error(`示例配置不合法：\n${issues}`);
  }
  return result.data as EpisodeConfig;
}
