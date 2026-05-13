"use client";

import {
  FormControl,
  FormControlProps,
  FormHelperText,
  FormHelperTextProps,
  FormLabel,
  InputLabelProps,
  MenuItem,
  Select,
  SelectProps,
} from "@mui/material";
import { ReactNode } from "react";

export function SelectOptions(P: {
  label: string;
  innerProps?: {
    formControl: Omit<FormControlProps, "children">;
    label?: Omit<InputLabelProps, "children">;
    select?: Omit<SelectProps, "children">;
    helper?: Omit<FormHelperTextProps, "children">;
  };
  options: (string | { value: string; text: string })[];
  helperText?: ReactNode;
}) {
  return (
    <FormControl {...P.innerProps?.formControl}>
      <FormLabel className="mb-2" {...P.innerProps?.label}>
        {P.label}
      </FormLabel>
      <Select {...P.innerProps?.select}>
        {P.options.map((i, index) =>
          typeof i == "string" ? (
            <MenuItem value={i} key={index}>
              {i}
            </MenuItem>
          ) : (
            <MenuItem value={i.value} key={index}>
              {i.text}
            </MenuItem>
          )
        )}
      </Select>
      {P.helperText && (
        <FormHelperText {...P.innerProps?.helper}>
          {P.helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
}
