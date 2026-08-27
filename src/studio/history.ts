import type { EpisodeConfig } from "../types";

const MAX = 50;

function shallowEqual(a: EpisodeConfig, b: EpisodeConfig): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export class ConfigHistory {
  private stack: EpisodeConfig[] = [];
  private cursor = -1;

  constructor(initial: EpisodeConfig) {
    this.stack.push(initial);
    this.cursor = 0;
  }

  push(c: EpisodeConfig): void {
    if (shallowEqual(this.stack[this.cursor]!, c)) return;
    this.stack = this.stack.slice(0, this.cursor + 1);
    this.stack.push(c);
    if (this.stack.length > MAX) this.stack.shift();
    this.cursor = this.stack.length - 1;
  }

  undo(): EpisodeConfig | null {
    if (this.cursor <= 0) return null;
    this.cursor -= 1;
    return this.stack[this.cursor]!;
  }

  redo(): EpisodeConfig | null {
    if (this.cursor >= this.stack.length - 1) return null;
    this.cursor += 1;
    return this.stack[this.cursor]!;
  }

  canUndo(): boolean {
    return this.cursor > 0;
  }

  canRedo(): boolean {
    return this.cursor < this.stack.length - 1;
  }

  current(): EpisodeConfig {
    return this.stack[this.cursor]!;
  }
}
