import React from "react";
import { FieldProps } from "./ColorField";
import { inputBase, labelBase, fieldRow } from "../tokens";

export const TextField: React.FC<FieldProps<string> & { placeholder?: string }> = ({ value, onChange, label, placeholder }) => {
  return (
    <div style={fieldRow}>
      <label style={labelBase}>{label}</label>
      <input
        type="text"
        value={value ?? ""}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        style={inputBase}
      />
    </div>
  );
};
