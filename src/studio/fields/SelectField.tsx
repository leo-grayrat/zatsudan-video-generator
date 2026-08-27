import React from "react";
import { FieldProps } from "./ColorField";
import { inputBase, labelBase, fieldRow } from "../tokens";

export interface SelectFieldProps<T extends string> extends FieldProps<T> {
  options: { value: T; label: string }[];
}

export function SelectField<T extends string>({
  value,
  onChange,
  label,
  options,
}: SelectFieldProps<T>) {
  return (
    <div style={fieldRow}>
      <label style={labelBase}>{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        style={{ ...inputBase, appearance: "none", cursor: "pointer" }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
