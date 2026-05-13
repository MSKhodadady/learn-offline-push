"use client";

import { adminTheme } from "@/app/themes";
import { ThemeProvider } from "@mui/material";
import { ReactNode } from "react";

export default function AdminLayout(P: { children: ReactNode }) {
  return <ThemeProvider theme={adminTheme}>{P.children}</ThemeProvider>;
}
