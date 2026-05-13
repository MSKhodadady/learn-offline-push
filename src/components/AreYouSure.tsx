"use client";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { ReactNode } from "react";

export function AreYouSure(P: {
  onClose(): void;
  open: boolean;
  onSure(): void;
  title: ReactNode;
}) {
  return (
    <Dialog open={P.open} onClose={P.onClose}>
      <DialogTitle>تأیید حذف</DialogTitle>
      <DialogContent>{P.title}</DialogContent>
      <DialogActions>
        <Button onClick={P.onClose}>انصراف</Button>
        <Button color="error" onClick={P.onSure}>
          حذف
        </Button>
      </DialogActions>
    </Dialog>
  );
}
