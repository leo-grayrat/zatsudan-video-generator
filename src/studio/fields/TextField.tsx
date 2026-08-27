import React from "react";
import { FieldProps } from "./ColorField";

export const TextField: React.FC<FieldProps<string>> = ({ value, onChange, label }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 8 }}>
      <label style={{ fontSize: 12, opacity: 0.8 }}>{label}</label>
      <input
        type="text"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: "#0f1217",
          color: "#fff",
          border: "1px solid #2a2f3a",
          borderRadius: 4,
          padding: "4px 6px",
          fontSize: 13,
        }}
      />
    </div>
  );
};
