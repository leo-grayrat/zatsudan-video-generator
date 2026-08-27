import React from "react";
import { FieldProps } from "./ColorField";

const FONTS = [
  "Noto Sans CJK SC",
  "Inter",
  "Source Han Sans",
  "Sarasa Mono SC",
  "PingFang SC",
  "Microsoft YaHei",
  "sans-serif",
];

export const FontField: React.FC<FieldProps<string>> = ({ value, onChange, label }) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 8 }}>
      <label style={{ fontSize: 12, opacity: 0.8 }}>{label}</label>
      <input
        list="studio-fonts"
        type="text"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="选择或输入字体名"
        style={{
          background: "#0f1217",
          color: "#fff",
          border: "1px solid #2a2f3a",
          borderRadius: 4,
          padding: "4px 6px",
          fontSize: 13,
        }}
      />
      <datalist id="studio-fonts">
        {FONTS.map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>
    </div>
  );
};
