import React from "react";
import { inputBase, labelBase, fieldRow } from "../tokens";

export interface FieldProps<T> {
  value: T;
  onChange: (v: T) => void;
  label: string;
}

export const ColorField: React.FC<FieldProps<string> & { allowText?: boolean }> = ({
  value,
  onChange,
  label,
}) => {
  return (
    <div style={fieldRow}>
      <label style={labelBase}>{label}</label>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <input
          type="color"
          value={value || "#000000"}
          onChange={(e) => onChange(e.target.value)}
          style={{ ...inputBase, padding: 0, width: 36, height: 30, flex: "none" }}
        />
        <input
          type="text"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          style={{ ...inputBase, flex: 1, fontFamily: "monospace" }}
        />
      </div>
    </div>
  );
};
