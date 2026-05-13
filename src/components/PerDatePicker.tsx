"use client";

import { AdapterDateFnsJalali } from "@mui/x-date-pickers/AdapterDateFnsJalali";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";

export type DatePickerProps = Parameters<typeof DatePicker>[0];

export function PerDatePicker(P: DatePickerProps) {
  return (
    <LocalizationProvider dateAdapter={AdapterDateFnsJalali}>
      <DatePicker {...P} />
    </LocalizationProvider>
  );
}
