import React, { useEffect, useState } from "react";
import { ConfigPanel } from "./ConfigPanel";
import type { EpisodeConfig } from "../types";

declare global {
  interface Window {
    __episodeConfig?: EpisodeConfig;
  }
}

const STORAGE_KEY = "episodeConfig";

const DEFAULT_CONFIG: EpisodeConfig = {
  meta: { title: "Untitled", episodeNo: 1, date: "", fps: 30, width: 1920, height: 1080 },
  speakers: [],
  tracks: [],
  cues: [],
  style: {
    layout: "horizontal",
    highlight: "scaleBrightness",
    caption: "bar",
    background: { type: "solid", color: "#101418" },
    waveform: { enabled: false, position: "aboveCaption", height: 40, color: "#ffffff" },
  },
};

function loadConfig(): EpisodeConfig {
  if (typeof window === "undefined") return DEFAULT_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as EpisodeConfig;
  } catch {
    // ignore
  }
  return DEFAULT_CONFIG;
}

export const StudioMount: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState<EpisodeConfig>(() => loadConfig());

  // TODO: replace with Studio custom panel API (window.remotionStudioChannel / context).
  useEffect(() => {
    window.__episodeConfig = config;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore quota errors
    }
  }, [config]);

  // TODO: Episode.tsx should subscribe via Studio API. Temporary: notify via custom event.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("episodeConfigChange", { detail: config }));
  }, [config]);

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          position: "fixed",
          top: 12,
          right: 12,
          zIndex: 9999,
          background: "#2a2f3a",
          color: "#fff",
          border: "1px solid #3a4150",
          borderRadius: 6,
          padding: "6px 12px",
          fontSize: 13,
          cursor: "pointer",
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
            zIndex: 9998,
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

export default StudioMount;
