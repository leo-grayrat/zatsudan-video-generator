import React, { useEffect, useState } from "react";
import { tokens, btnPrimary as _bp, btnSecondary as _bs, btnDanger as _bd, btnGhost as _bg } from "./tokens";
import { STRINGS } from "./i18n";

export const Button: React.FC<{
  variant?: "primary" | "secondary" | "danger" | "ghost";
  onClick: (e: React.MouseEvent) => void;
  children: React.ReactNode;
  style?: React.CSSProperties;
  title?: string;
}> = ({ variant = "secondary", onClick, children, style, title }) => {
  const base = variant === "primary" ? _bp : variant === "danger" ? _bd : variant === "ghost" ? _bg : _bs;
  return (
    <button
      onClick={onClick}
      title={title}
      style={{ ...base, ...style }}
      onMouseEnter={(e) => {
        const el = e.currentTarget;
        if (variant === "primary") el.style.filter = "brightness(1.1)";
        else if (variant === "danger") el.style.background = "rgba(255,107,107,0.12)";
        else if (variant === "secondary") el.style.borderColor = tokens.fg.accent;
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget;
        el.style.filter = "";
        el.style.background = variant === "danger" ? "transparent" : variant === "primary" ? tokens.fg.accent : tokens.bg.raised;
        if (variant === "secondary") el.style.borderColor = tokens.border.strong;
      }}
    >
      {children}
    </button>
  );
};

export const Section: React.FC<{
  title: string;
  count?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, count, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: `1px solid ${tokens.border.subtle}`, marginBottom: tokens.space[2] }}>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          width: "100%",
          textAlign: "left",
          background: "transparent",
          color: tokens.fg.primary,
          border: "none",
          padding: `${tokens.space[2]}px 0`,
          fontSize: tokens.fontSize.lg,
          fontWeight: 600,
          cursor: "pointer",
          fontFamily: "inherit",
          display: "flex",
          alignItems: "center",
          gap: tokens.space[2],
          borderLeft: open ? `2px solid ${tokens.fg.accent}` : "2px solid transparent",
          paddingLeft: tokens.space[2],
          transition: "border-color .15s ease",
        }}
      >
        <span style={{ color: tokens.fg.accent, fontSize: 10, transition: "transform .2s", transform: open ? "rotate(0deg)" : "rotate(-90deg)" }}>▼</span>
        <span style={{ flex: 1 }}>{title}</span>
        {typeof count === "number" && (
          <span
            style={{
              fontSize: tokens.fontSize.xs,
              color: tokens.fg.muted,
              background: tokens.bg.sunken,
              padding: "1px 8px",
              borderRadius: 9999,
              fontWeight: 500,
            }}
          >
            {count}
          </span>
        )}
      </button>
      {open && <div style={{ padding: `${tokens.space[2]}px 0 ${tokens.space[3]}px` }}>{children}</div>}
    </div>
  );
};

type CardColor = "accent" | "success" | "warning";

const cardColorValue = (c: CardColor): string => {
  if (c === "success") return tokens.status.success;
  if (c === "warning") return tokens.status.warning;
  return tokens.fg.accent;
};

export const ArrayCard: React.FC<{
  index: number;
  color?: CardColor;
  onRemove: () => void;
  children: React.ReactNode;
}> = ({ index, color = "accent", onRemove, children }) => {
  return (
    <div
      style={{
        background: tokens.bg.raised,
        border: `1px solid ${tokens.border.subtle}`,
        borderLeft: `3px solid ${cardColorValue(color)}`,
        borderRadius: tokens.radius.md,
        padding: tokens.space[2],
        marginBottom: tokens.space[2],
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: tokens.space[1] }}>
        <strong style={{ color: tokens.fg.secondary, fontSize: tokens.fontSize.sm, fontWeight: 600 }}>
          #{index + 1}
        </strong>
        <Button variant="danger" onClick={onRemove} style={{ padding: "2px 8px", fontSize: tokens.fontSize.sm }}>
          {STRINGS.buttons.remove}
        </Button>
      </div>
      {children}
    </div>
  );
};

export const Toast: React.FC<{
  message: string;
  type: "success" | "error" | "info";
  onDismiss: () => void;
}> = ({ message, type, onDismiss }) => {
  useEffect(() => {
    const t = setTimeout(onDismiss, 3000);
    return () => clearTimeout(t);
  }, [onDismiss]);
  const color = type === "success" ? tokens.status.success : type === "error" ? tokens.status.error : tokens.fg.accent;
  return (
    <div
      onClick={onDismiss}
      style={{
        position: "fixed",
        top: 70,
        right: 16,
        background: tokens.bg.raised,
        color: tokens.fg.primary,
        border: `1px solid ${color}`,
        borderLeft: `3px solid ${color}`,
        borderRadius: tokens.radius.sm,
        padding: "10px 16px",
        fontSize: tokens.fontSize.md,
        cursor: "pointer",
        zIndex: 100000,
        boxShadow: tokens.shadow.md,
        maxWidth: 360,
        animation: "slideIn .2s ease",
      }}
    >
      {message}
    </div>
  );
};

export const EmptyState: React.FC<{ message: string; actionLabel?: string; onAction?: () => void }> = ({ message, actionLabel, onAction }) => (
  <div
    style={{
      border: `1px dashed ${tokens.border.strong}`,
      borderRadius: tokens.radius.md,
      padding: `${tokens.space[4]}px ${tokens.space[2]}px`,
      textAlign: "center",
      color: tokens.fg.muted,
      fontSize: tokens.fontSize.md,
      marginBottom: tokens.space[2],
    }}
  >
    <div style={{ fontSize: 24, marginBottom: tokens.space[1] }}>∅</div>
    <div style={{ marginBottom: actionLabel ? tokens.space[2] : 0 }}>{message}</div>
    {actionLabel && onAction && (
      <Button variant="primary" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </div>
);

export const HelpHint: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ fontSize: tokens.fontSize.sm, color: tokens.fg.muted, marginTop: 2, marginBottom: tokens.space[2] }}>
    {text}
  </div>
);

const ONBOARDING_KEY = "onboardingDone";

export const Onboarding: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const total = STRINGS.onboarding.length;
  const current = STRINGS.onboarding[step]!;

  const finish = () => {
    try {
      window.localStorage.setItem(ONBOARDING_KEY, "1");
    } catch {
      // ignore
    }
    onComplete();
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        zIndex: 200000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backdropFilter: "blur(6px)",
      }}
    >
      <div
        style={{
          background: tokens.bg.raised,
          border: `1px solid ${tokens.border.strong}`,
          borderRadius: tokens.radius.lg,
          padding: tokens.space[8],
          maxWidth: 480,
          width: "90%",
          boxShadow: tokens.shadow.md,
        }}
      >
        <div style={{ display: "flex", gap: 4, marginBottom: tokens.space[4] }}>
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 2,
                background: i <= step ? tokens.fg.accent : tokens.border.subtle,
                transition: "background .2s",
              }}
            />
          ))}
        </div>
        <h2 style={{ margin: `0 0 ${tokens.space[2]}px`, color: tokens.fg.primary, fontSize: 22, fontWeight: 700 }}>
          {current.title}
        </h2>
        <p style={{ margin: `0 0 ${tokens.space[6]}px`, color: tokens.fg.secondary, fontSize: 14, lineHeight: 1.6 }}>
          {current.desc}
        </p>
        <div style={{ display: "flex", justifyContent: "space-between", gap: tokens.space[2] }}>
          <Button variant="ghost" onClick={finish}>
            {STRINGS.onboardingCta.skip}
          </Button>
          <div style={{ display: "flex", gap: tokens.space[2] }}>
            {step > 0 && (
              <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
                {STRINGS.onboardingCta.back}
              </Button>
            )}
            <Button
              variant="primary"
              onClick={() => (step < total - 1 ? setStep((s) => s + 1) : finish())}
            >
              {step < total - 1 ? STRINGS.onboardingCta.next : STRINGS.onboardingCta.done}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export function shouldShowOnboarding(): boolean {
  try {
    return !window.localStorage.getItem(ONBOARDING_KEY);
  } catch {
    return true;
  }
}
