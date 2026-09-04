import React from "react";
import type { HighlightKind, LayoutKind, Speaker, HighlightOverrides, LayoutOverrides } from "../types";
import type { SpeakerAvatarProps } from "./SpeakerAvatar";

export interface SpeakerLayoutProps {
  speakers: Speaker[];
  currentSpeakerId: string | null;
  highlight: HighlightKind;
  highlightOverrides: HighlightOverrides;
  layout: LayoutKind;
  layoutOverrides: LayoutOverrides;
  width: number;
  height: number;
  ease?: [number, number, number, number];
  children: (avatar: SpeakerAvatarProps) => React.ReactNode;
}

interface Slot {
  speaker: Speaker;
  size: number;
  position: { x: number; y: number };
}

const computeSlots = (speakers: Speaker[], layout: LayoutKind, width: number, height: number, o: LayoutOverrides): Slot[] => {
  const n = speakers.length;
  if (n === 0) return [];

  if (layout === "horizontal") {
    const size = Math.min(width / (n * (o.sizeFactor ?? 1.6)), o.sizeCap ?? 280);
    const y = height * (o.centerYRatio ?? 0.32);
    const step = width / (n + 1);
    return speakers.map((speaker, i) => ({ speaker, size, position: { x: step * (i + 1), y } }));
  }

  if (layout === "vertical") {
    const size = Math.min(height / (n * (o.sizeFactor ?? 1.8)), o.sizeCap ?? 260);
    const x = width * (o.centerXRatio ?? 0.18);
    const step = height / (n + 1);
    return speakers.map((speaker, i) => ({ speaker, size, position: { x, y: step * (i + 1) } }));
  }

  if (layout === "hostWithGuests") {
    const [host, ...guests] = speakers;
    const hostSize = o.hostSize ?? 300;
    const guestSize = o.guestSize ?? 180;
    const slots: Slot[] = [];
    if (host) {
      slots.push({ speaker: host, size: hostSize, position: { x: width / 2, y: height * (o.hostYRatio ?? 0.28) } });
    }
    const g = guests.length;
    if (g > 0) {
      const y = height * (o.guestYRatio ?? 0.55);
      const step = width / (g + 1);
      guests.forEach((speaker, i) => {
        slots.push({ speaker, size: guestSize, position: { x: step * (i + 1), y } });
      });
    }
    return slots;
  }

  // arc
  const size = o.sizeCap ?? 220;
  const cx = width / 2;
  const cy = height * (o.arcCenterY ?? 1.2);
  const radius = Math.min(width * (o.arcRadiusX ?? 0.4), height * (o.arcRadiusY ?? 0.6));
  return speakers.map((speaker, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1); // 0..1
    const angle = Math.PI * (1 - t); // PI -> 0
    return { speaker, size, position: { x: cx + radius * Math.cos(angle), y: cy - radius * Math.sin(angle) } };
  });
};

export const SpeakerLayout: React.FC<SpeakerLayoutProps> = ({ speakers, currentSpeakerId, highlight, highlightOverrides, layout, layoutOverrides, width, height, ease, children }) => {
  const slots = computeSlots(speakers, layout, width, height, layoutOverrides);
  return (
    <div style={{ position: "relative", width, height, overflow: "hidden" }}>
      {slots.map((slot) =>
        children({
          speaker: slot.speaker,
          isActive: slot.speaker.id === currentSpeakerId,
          highlight,
          highlightOverrides,
          size: slot.size,
          position: slot.position,
          ease,
        })
      )}
    </div>
  );
};