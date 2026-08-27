import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { ConfigPanel } from "./ConfigPanel";
import { DEFAULT_CONFIG } from "../Root";
import type { EpisodeConfig } from "../types";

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
  const [config, setConfig] = useState<EpisodeConfig>(() => loadConfig());

  useEffect(() => {
    window.__episodeConfig = config;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore quota
    }
    window.dispatchEvent(new CustomEvent("episodeConfigChange", { detail: config }));
  }, [config]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setConfig(mergeConfig(DEFAULT_CONFIG, JSON.parse(e.newValue)));
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "fixed",
          top: 12,
          right: 12,
          zIndex: 99999,
          background: "#2a2f3a",
          color: "#fff",
          border: "1px solid #3a4150",
          borderRadius: 6,
          padding: "6px 12px",
          fontSize: 13,
          cursor: "pointer",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        ⚙ Config
      </button>
      {open && (
        <div
          style={{
            position: "fixed",
            top: 60,
            right: 0,
            width: 420,
            height: "calc(100vh - 60px)",
            overflow: "auto",
            background: "#1a1d24",
            color: "#fff",
            padding: 16,
            boxShadow: "-4px 0 12px rgba(0,0,0,0.4)",
            zIndex: 99998,
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <h3 style={{ margin: 0, fontSize: 15 }}>Episode Config</h3>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: "transparent",
                color: "#fff",
                border: "1px solid #3a4150",
                borderRadius: 4,
                padding: "2px 8px",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>
          <ConfigPanel config={config} onChange={setConfig} />
        </div>
      )}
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
