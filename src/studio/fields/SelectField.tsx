import React from "react";
import { FieldProps } from "./ColorField";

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
    <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 8 }}>
      <label style={{ fontSize: 12, opacity: 0.8 }}>{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        style={{
          background: "#0f1217",
          color: "#fff",
          border: "1px solid #2a2f3a",
          borderRadius: 4,
          padding: "4px 6px",
          fontSize: 13,
        }}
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
