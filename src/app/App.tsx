import React, { useEffect, useState } from "react";
import { Wizard } from "./Wizard";
import { Workbench } from "./Workbench";
import { Toast, Button } from "./ui";
import { tokens } from "./tokens";
import { STRINGS } from "./i18n";
import { DEFAULT_CONFIG, WIZARD_DONE_KEY, STORAGE_KEY } from "./state";
import type { EpisodeConfig } from "../types";

export const App: React.FC = () => {
  const [wizardDone, setWizardDone] = useState<boolean>(() => {
    try {
      return !!window.localStorage.getItem(WIZARD_DONE_KEY);
    } catch {
      return false;
    }
  });
  const [config, setConfig] = useState<EpisodeConfig>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
    } catch {
      // ignore
    }
    return DEFAULT_CONFIG;
  });
  const [toast, setToast] = useState<{ id: number; message: string; type: "success" | "error" | "info" } | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore quota
    }
  }, [config]);

  const showToast = (message: string, type: "success" | "error" | "info" = "info") => {
    setToast({ id: Date.now(), message, type });
  };

  const startOver = () => {
    try {
      window.localStorage.removeItem(WIZARD_DONE_KEY);
    } catch {
      // ignore
    }
    setWizardDone(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: tokens.bg.base }}>
      <div
        style={{
          height: 48,
          background: tokens.bg.raised,
          borderBottom: `1px solid ${tokens.border.subtle}`,
          display: "flex",
          alignItems: "center",
          padding: `0 ${tokens.space[5]}px`,
          gap: tokens.space[4],
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <span style={{ fontSize: 18 }}>🎙️</span>
          <strong style={{ color: tokens.fg.primary, fontSize: 14, fontWeight: 700 }}>
            {STRINGS.appName}
          </strong>
          <span style={{ color: tokens.fg.muted, fontSize: 12 }}>{STRINGS.appTagline}</span>
        </div>
        <div style={{ flex: 1 }} />
        {!wizardDone && (
          <Button variant="ghost" onClick={startOver}>
            🔄 重新开始引导
          </Button>
        )}
        {wizardDone && (
          <Button variant="ghost" onClick={startOver} title="重新走一遍引导">
            重新走引导
          </Button>
        )}
      </div>
      <div style={{ flex: 1, overflow: "hidden" }}>
        {wizardDone ? (
          <Workbench
            config={config}
            onChange={setConfig}
            onToast={showToast}
            onShowWizard={() => setWizardDone(false)}
          />
        ) : (
          <Wizard
            config={config}
            onChange={setConfig}
            onComplete={() => {
              try {
                window.localStorage.setItem(WIZARD_DONE_KEY, "1");
              } catch {
                // ignore
              }
              setWizardDone(true);
            }}
            onToast={showToast}
          />
        )}
      </div>
      {toast && (
        <Toast key={toast.id} message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />
      )}
    </div>
  );
};
