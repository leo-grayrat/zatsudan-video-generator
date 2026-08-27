// Hallmark · macrostructure: Workbench shell · theme: Newsprint
// Nav: N9 edge-aligned minimal (logo left · sparse right) — preserves 48px height
// Footer: Ft2 inline rule (single line of credits) — shown only on the workbench's bottom rule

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
  const [showFaq, setShowFaq] = useState(false);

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
    if (!window.confirm("重新走引导会清空所有内容。确定继续？")) return;
    try {
      window.localStorage.removeItem(WIZARD_DONE_KEY);
    } catch {
      // ignore
    }
    setWizardDone(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: tokens.color.paper, color: tokens.color.ink, fontFamily: tokens.font.body }}>
      {/* N9 edge-aligned minimal — left wordmark, vast empty space, right meta */}
      <header
        style={{
          height: 56,
          background: tokens.color.paper,
          borderBottom: `${tokens.rule.body} solid ${tokens.color.ink}`,
          padding: `0 ${tokens.space[6]}px`,
          display: "flex",
          alignItems: "center",
          flexShrink: 0,
          position: "relative",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: tokens.space[3] }}>
          <span
            style={{
              fontFamily: tokens.font.display,
              fontWeight: 700,
              fontSize: tokens.text.lg,
              letterSpacing: "0.02em",
              color: tokens.color.ink,
            }}
          >
            杂谈电台·工作台
          </span>
          <span
            style={{
              fontFamily: tokens.font.display,
              fontStyle: "italic",
              fontSize: tokens.text.sm,
              color: tokens.color.inkMute,
            }}
          >
            {STRINGS.appTagline}
          </span>
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", alignItems: "center", gap: tokens.space[3] }}>
          <span
            style={{
              fontFamily: tokens.font.mono,
              fontSize: tokens.text.xs,
              color: tokens.color.inkMute,
              letterSpacing: "0.04em",
            }}
          >
            {STRINGS.appEdition}
          </span>
          {wizardDone && (
            <>
              <Button variant="ghost" onClick={() => setShowFaq((v) => !v)}>
                常见疑问
              </Button>
              <Button variant="ghost" onClick={startOver}>
                重新走引导
              </Button>
            </>
          )}
        </div>
      </header>

      <main style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column" }}>
        {wizardDone ? (
          <>
            <div style={{ flex: 1, overflow: "hidden" }}>
              <Workbench
                config={config}
                onChange={setConfig}
                onToast={showToast}
                onShowWizard={() => setWizardDone(false)}
              />
            </div>
            {/* Ft2 inline rule — single line of credits + keyboard hints */}
            <footer
              style={{
                height: 36,
                background: tokens.color.paper,
                borderTop: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`,
                padding: `0 ${tokens.space[6]}px`,
                display: "flex",
                alignItems: "center",
                gap: tokens.space[5],
                fontSize: tokens.text.xs,
                color: tokens.color.inkMute,
                fontFamily: tokens.font.mono,
                flexShrink: 0,
              }}
            >
              <span>{STRINGS.footer.line1}</span>
              <span style={{ flex: 1 }} />
              <span>{STRINGS.footer.line2}</span>
              {STRINGS.footer.links.map((l, i) => (
                <a
                  key={i}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  style={{ color: tokens.color.inkSoft, textDecoration: "none", borderBottom: `1px solid ${tokens.color.ruleSoft}` }}
                >
                  {l}
                </a>
              ))}
            </footer>
          </>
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

        {showFaq && (
          <div
            onClick={() => setShowFaq(false)}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(26,24,21,0.5)",
              zIndex: 100000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: tokens.space[6],
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: tokens.color.paper,
                border: `${tokens.rule.heavy} solid ${tokens.color.ink}`,
                maxWidth: 640,
                width: "100%",
                maxHeight: "80vh",
                overflow: "auto",
                padding: tokens.space[8],
                boxShadow: `8px 8px 0 ${tokens.color.ink}`,
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontFamily: tokens.font.display,
                  fontSize: tokens.text["2xl"],
                  fontWeight: 700,
                  color: tokens.color.ink,
                }}
              >
                {STRINGS.faq.title}
              </h2>
              <dl style={{ margin: `${tokens.space[5]}px 0 0` }}>
                {STRINGS.faq.items.map((item, i) => (
                  <div key={i} style={{ borderTop: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`, padding: `${tokens.space[3]}px 0` }}>
                    <dt style={{ fontFamily: tokens.font.display, fontWeight: 700, fontSize: tokens.text.md, marginBottom: 4 }}>{item.q}</dt>
                    <dd style={{ margin: 0, fontSize: tokens.text.base, color: tokens.color.inkSoft, lineHeight: 1.6 }}>{item.a}</dd>
                  </div>
                ))}
                <div style={{ borderTop: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`, padding: `${tokens.space[3]}px 0` }}>
                  <dt style={{ fontFamily: tokens.font.display, fontWeight: 700, fontSize: tokens.text.md, marginBottom: 4 }}>{STRINGS.shortcut.title}</dt>
                  <dd style={{ margin: 0, fontSize: tokens.text.base, color: tokens.color.inkSoft, lineHeight: 1.8 }}>
                    {STRINGS.shortcut.items.map((s, i) => {
                      const display = s.key.replace("{mod}", STRINGS.shortcut.isMac ? "⌘" : "Ctrl");
                      return (
                        <div key={i} style={{ display: "flex", gap: tokens.space[4] }}>
                          <kbd style={{ background: tokens.color.paperSunken, border: `${tokens.rule.hair} solid ${tokens.color.ruleSoft}`, padding: "2px 8px", fontFamily: tokens.font.mono, minWidth: 140 }}>{display}</kbd>
                          <span>{s.desc}</span>
                        </div>
                      );
                    })}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}
      </main>

      {toast && <Toast key={toast.id} message={toast.message} type={toast.type} onDismiss={() => setToast(null)} />}
    </div>
  );
};
