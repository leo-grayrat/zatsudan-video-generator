import React from "react";
import { FieldProps } from "./ColorField";
import { inputBase, labelBase, fieldRow } from "../tokens";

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
    <div style={fieldRow}>
      <label style={labelBase}>{label}</label>
      <input
        list="studio-fonts"
        type="text"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="选择或输入字体名"
        style={inputBase}
      />
      <datalist id="studio-fonts">
        {FONTS.map((f) => (
          <option key={f} value={f} />
        ))}
      </datalist>
    </div>
  );
};
