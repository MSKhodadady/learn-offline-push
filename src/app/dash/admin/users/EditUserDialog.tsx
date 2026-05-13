"use client";

import { userUpdateSchema } from "@/lib/zod/userSchema";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useForm } from "react-hook-form";

interface EditUserDialogProps {
  userToChange: { id: number; fullName: string; username: string } | null;
  onClose: () => void;
  onSave: (d: { userId: number; full_name: string; username: string }) => void;
}

export function EditUserDialog(P: EditUserDialogProps) {
  return (
    <Dialog
      open={P.userToChange != null}
      onClose={P.onClose}
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle>تغییر مشخصات کاربر</DialogTitle>
      <DialogContent>
        {P.userToChange != null && (
          <Form
            user={P.userToChange}
            onSave={(d) => {
              P.onSave(d);
              P.onClose();
            }}
            onClose={P.onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function Form(P: {
  user: { id: number; fullName: string; username: string };
  onSave: EditUserDialogProps["onSave"];
  onClose(): void;
}) {
  const {
    register,
    reset,
    formState: { errors, defaultValues },
    handleSubmit,
  } = useForm({
    resolver: zodResolver(userUpdateSchema),
    defaultValues: {
      fullName: P.user?.fullName ?? "",
      username: P.user?.username ?? "",
    },
  });

  const handleSave = (d: { fullName: string; username: string }) => {
    if (P.user == null) return;
    P.onSave({
      userId: P.user.id,
      full_name: d.fullName.trim(),
      username: d.username.trim(),
    });
    reset();
  };

  return (
    <Box
      component="form"
      sx={{ pt: 2, display: "flex", flexDirection: "column", gap: 2 }}
      onSubmit={handleSubmit(handleSave)}
    >
      <TextField
        label="نام کامل"
        fullWidth
        variant="outlined"
        {...register("fullName")}
        error={!!errors.fullName}
        helperText={errors.fullName?.message}
      />

      <TextField
        label="نام کاربری"
        fullWidth
        variant="outlined"
        {...register("username")}
        error={!!errors.username}
        helperText={errors.username?.message}
      />
      <DialogActions>
        <Button
          onClick={() => {
            reset();
            P.onClose();
          }}
        >
          انصراف
        </Button>
        <Button type="submit" variant="contained">
          ذخیره
        </Button>
      </DialogActions>
    </Box>
  );
}
