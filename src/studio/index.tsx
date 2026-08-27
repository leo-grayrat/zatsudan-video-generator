import React, { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom/client";
import { ConfigPanel } from "./ConfigPanel";
import { DEFAULT_CONFIG } from "../Root";
import { tokens } from "./tokens";
import { STRINGS } from "./i18n";
import { Button, Onboarding, shouldShowOnboarding } from "./components";
import type { EpisodeConfig } from "../types";
import { ConfigHistory } from "./history";
import { loadExample } from "./exampleLoader";
import { DEFAULT_W, DEFAULT_H, FPS } from "../types";

declare global {
  interface Window {
    __episodeConfig?: EpisodeConfig;
  }
}

const STORAGE_KEY = "episodeConfig";

function loadConfig(): EpisodeConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EpisodeConfig>;
      return mergeConfig(DEFAULT_CONFIG, parsed);
    }
  } catch {
    // ignore
  }
  return DEFAULT_CONFIG;
}

function mergeConfig(base: EpisodeConfig, patch: Partial<EpisodeConfig>): EpisodeConfig {
  return {
    ...base,
    ...patch,
    meta: { ...base.meta, ...(patch.meta ?? {}) },
    speakers: patch.speakers ?? base.speakers,
    tracks: patch.tracks ?? base.tracks,
    cues: patch.cues ?? base.cues,
    style: {
      ...base.style,
      ...(patch.style ?? {}),
      background: { ...base.style.background, ...(patch.style?.background ?? {}) },
      waveform: { ...base.style.waveform, ...(patch.style?.waveform ?? {}) },
    },
  };
}

const StudioConfigPanel: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [config, setConfigState] = useState<EpisodeConfig>(() => loadConfig());
  const [onboarding, setOnboarding] = useState(false);
  const [saved, setSaved] = useState(false);
  const historyRef = useRef<ConfigHistory | null>(null);
  if (historyRef.current === null) historyRef.current = new ConfigHistory(config);
  const [historyTick, setHistoryTick] = useState(0);

  useEffect(() => {
    setOnboarding(shouldShowOnboarding());
  }, []);

  useEffect(() => {
    window.__episodeConfig = config;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore quota
    }
    window.dispatchEvent(new CustomEvent("episodeConfigChange", { detail: config }));
    setSaved(true);
    const t = setTimeout(() => setSaved(false), 1500);
    return () => clearTimeout(t);
  }, [config]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setConfigState(mergeConfig(DEFAULT_CONFIG, JSON.parse(e.newValue)));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const setConfig = (next: EpisodeConfig) => {
    historyRef.current!.push(next);
    setHistoryTick((x) => x + 1);
    setConfigState(next);
  };

  const handleUndo = () => {
    const prev = historyRef.current!.undo();
    if (prev) {
      setHistoryTick((x) => x + 1);
      setConfigState(prev);
    }
  };
  const handleRedo = () => {
    const next = historyRef.current!.redo();
    if (next) {
      setHistoryTick((x) => x + 1);
      setConfigState(next);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const k = e.key.toLowerCase();
      if (k === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((k === "z" && e.shiftKey) || k === "y") {
        e.preventDefault();
        handleRedo();
      } else if (k === "s") {
        e.preventDefault();
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
        } catch {
          // ignore
        }
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [config]);

  const handleLoadExample = () => {
    try {
      const ex = loadExample();
      setConfig(ex);
    } catch (e) {
      window.alert(`载入示例失败：${e instanceof Error ? e.message : String(e)}`);
    }
  };

  const handleReset = () => {
    if (!window.confirm("恢复默认配置会清空当前所有内容，确定继续？")) return;
    setConfig(DEFAULT_CONFIG);
  };

  // 触发 Remotion 跳帧（用 CustomEvent 给 Episode 组件）
  const handleJumpToCue = (startSec: number) => {
    window.dispatchEvent(new CustomEvent("episodeJumpTo", { detail: startSec }));
  };

  const canUndo = historyTick >= 0 && historyRef.current!.canUndo();
  const canRedo = historyRef.current!.canRedo();

  return (
    <>
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 56,
          background: tokens.bg.raised,
          borderBottom: `1px solid ${tokens.border.subtle}`,
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 16,
          zIndex: 99999,
          fontFamily: "system-ui, -apple-system, sans-serif",
          boxShadow: tokens.shadow.sm,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <strong style={{ color: tokens.fg.primary, fontSize: 16, fontWeight: 700 }}>{STRINGS.productTitle}</strong>
          <span style={{ color: tokens.fg.muted, fontSize: 12 }}>{STRINGS.productSubtitle}</span>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 12, color: tokens.fg.muted, fontSize: 12 }}>
          {saved ? (
            <>
              <span style={{ color: tokens.status.success }}>●</span>
              <span>{STRINGS.toast.saved}</span>
            </>
          ) : (
            <span>· {DEFAULT_W}×{DEFAULT_H} @ {FPS}fps</span>
          )}
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          <Button variant="ghost" onClick={handleUndo} title="撤销 (Ctrl+Z)">
            ↶
          </Button>
          <Button variant="ghost" onClick={handleRedo} title="重做 (Ctrl+Y)">
            ↷
          </Button>
          <Button variant="secondary" onClick={() => setOpen((v) => !v)} title="设置 (Ctrl+,)">
            {STRINGS.configButton}
          </Button>
        </div>
      </div>
      <div style={{ height: 56 }} />
      {open && (
        <div
          style={{
            position: "fixed",
            top: 56,
            right: 0,
            width: 480,
            height: "calc(100vh - 56px)",
            overflow: "auto",
            background: tokens.bg.base,
            borderLeft: `1px solid ${tokens.border.subtle}`,
            boxShadow: tokens.shadow.md,
            zIndex: 99998,
            padding: 16,
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ margin: 0, color: tokens.fg.primary, fontSize: 15, fontWeight: 700 }}>
              {STRINGS.panelTitle}
            </h3>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              ✕
            </Button>
          </div>
          <ConfigPanel
            config={config}
            onChange={setConfig}
            onLoadExample={handleLoadExample}
            onReset={handleReset}
            onJumpToCue={handleJumpToCue}
          />
        </div>
      )}
      {onboarding && <Onboarding onComplete={() => setOnboarding(false)} />}
    </>
  );
};

export function mountStudioConfigPanel(): void {
  if (typeof document === "undefined") return;
  let host = document.getElementById("studio-config-root");
  if (!host) {
    host = document.createElement("div");
    host.id = "studio-config-root";
    document.body.appendChild(host);
  }
  ReactDOM.createRoot(host).render(
    <React.StrictMode>
      <StudioConfigPanel />
    </React.StrictMode>,
  );
}

export default StudioConfigPanel;
