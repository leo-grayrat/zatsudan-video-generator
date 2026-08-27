import React from "react";
import { FieldProps } from "./ColorField";
import { tokens, inputBase, labelBase, fieldRow } from "../tokens";

export const BoolField: React.FC<FieldProps<boolean>> = ({ value, onChange, label }) => {
  return (
    <label
      style={{
        display: "flex",
        alignItems: "center",
        gap: tokens.space[1],
        marginBottom: tokens.space[2],
        fontSize: tokens.fontSize.md,
        color: tokens.fg.secondary,
        cursor: "pointer",
      }}
    >
      <input
        type="checkbox"
        checked={!!value}
        onChange={(e) => onChange(e.target.checked)}
        style={{
          accentColor: tokens.fg.accent,
          width: 16,
          height: 16,
          cursor: "pointer",
        }}
      />
      {label}
    </label>
  );
};
