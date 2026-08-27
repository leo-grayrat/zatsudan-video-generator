import React from "react";
import { FieldProps } from "./ColorField";

export interface NumberFieldProps extends FieldProps<number> {
  min?: number;
  max?: number;
  step?: number;
}

export const NumberField: React.FC<NumberFieldProps> = ({
  value,
  onChange,
  label,
  min,
  max,
  step,
}) => {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 8 }}>
      <label style={{ fontSize: 12, opacity: 0.8 }}>{label}</label>
      <input
        type="number"
        value={value ?? 0}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const n = Number(e.target.value);
          onChange(Number.isFinite(n) ? n : 0);
        }}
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
