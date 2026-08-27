import React from "react";

export interface FieldProps<T> {
  value: T;
  onChange: (v: T) => void;
  label: string;
}

const row: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
  marginBottom: 8,
};

const lbl: React.CSSProperties = { fontSize: 12, opacity: 0.8 };

const input: React.CSSProperties = {
  background: "#0f1217",
  color: "#fff",
  border: "1px solid #2a2f3a",
  borderRadius: 4,
  padding: "4px 6px",
  fontSize: 13,
  fontFamily: "inherit",
};

export const ColorField: React.FC<FieldProps<string> & { allowText?: boolean }> = ({
  value,
  onChange,
  label,
}) => {
  return (
    <div style={row}>
      <label style={lbl}>{label}</label>
      <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
        <input
          type="color"
          value={value || "#000000"}
          onChange={(e) => onChange(e.target.value)}
          style={{ ...input, padding: 0, width: 32, height: 26 }}
        />
        <input
          type="text"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          style={{ ...input, flex: 1, fontFamily: "monospace" }}
        />
      </div>
    </div>
  );
};
