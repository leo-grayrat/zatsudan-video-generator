import React from "react";
import { FieldProps } from "./ColorField";

export const BoolField: React.FC<FieldProps<boolean>> = ({ value, onChange, label }) => {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        marginBottom: 8,
        fontSize: 13,
        cursor: "pointer",
      }}
    >
      <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
};
