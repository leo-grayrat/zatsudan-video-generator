import React from "react";
import { FieldProps } from "./ColorField";
import { inputBase, labelBase, fieldRow } from "../tokens";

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
    <div style={fieldRow}>
      <label style={labelBase}>{label}</label>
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
        style={inputBase}
      />
    </div>
  );
};
