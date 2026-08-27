import React from "react";
import type { HighlightKind, LayoutKind, Speaker } from "../types";
import type { SpeakerAvatarProps } from "./SpeakerAvatar";

export interface SpeakerLayoutProps {
  speakers: Speaker[];
  currentSpeakerId: string | null;
  highlight: HighlightKind;
  layout: LayoutKind;
  width: number;
  height: number;
  children: (avatar: SpeakerAvatarProps) => React.ReactNode;
}

interface Slot {
  speaker: Speaker;
  size: number;
  position: { x: number; y: number };
}

const computeSlots = (speakers: Speaker[], layout: LayoutKind, width: number, height: number): Slot[] => {
  const n = speakers.length;
  if (n === 0) return [];

  if (layout === "horizontal") {
    const size = Math.min(width / (n * 1.6), 280);
    const y = height * 0.32;
    const step = width / (n + 1);
    return speakers.map((speaker, i) => ({ speaker, size, position: { x: step * (i + 1), y } }));
  }

  if (layout === "vertical") {
    const size = Math.min(height / (n * 1.8), 260);
    const x = width * 0.18;
    const step = height / (n + 1);
    return speakers.map((speaker, i) => ({ speaker, size, position: { x, y: step * (i + 1) } }));
  }

  if (layout === "hostWithGuests") {
    const [host, ...guests] = speakers;
    const hostSize = 300;
    const guestSize = 180;
    const slots: Slot[] = [];
    if (host) {
      slots.push({ speaker: host, size: hostSize, position: { x: width / 2, y: height * 0.28 } });
    }
    const g = guests.length;
    if (g > 0) {
      const y = height * 0.55;
      const step = width / (g + 1);
      guests.forEach((speaker, i) => {
        slots.push({ speaker, size: guestSize, position: { x: step * (i + 1), y } });
      });
    }
    return slots;
  }

  // arc
  const size = 220;
  const cx = width / 2;
  const cy = height * 1.2;
  const radius = Math.min(width * 0.4, height * 0.6);
  // map speakers evenly across an upper arc; angle from left (PI) to right (0)
  return speakers.map((speaker, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1); // 0..1
    const angle = Math.PI * (1 - t); // PI -> 0
    return { speaker, size, position: { x: cx + radius * Math.cos(angle), y: cy - radius * Math.sin(angle) } };
  });
};

export const SpeakerLayout: React.FC<SpeakerLayoutProps> = ({ speakers, currentSpeakerId, highlight, layout, width, height, children }) => {
  const slots = computeSlots(speakers, layout, width, height);
  return (
    <div style={{ position: "relative", width, height, overflow: "hidden" }}>
      {slots.map((slot) =>
        children({
          speaker: slot.speaker,
          isActive: slot.speaker.id === currentSpeakerId,
          highlight,
          size: slot.size,
          position: slot.position,
        })
      )}
    </div>
  );
};
