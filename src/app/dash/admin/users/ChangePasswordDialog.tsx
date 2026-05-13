"use client";

import { changeUserPassSchema } from "@/lib/zod/userSchema";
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

interface PasswordDialogProps {
  userId: number | null;
  onClose: () => void;
  onSave: (password: string) => void;
}

export default function ChangePasswordDialog(P: PasswordDialogProps) {
  const {
    handleSubmit,
    formState: { errors },
    register,
    reset,
  } = useForm({
    resolver: zodResolver(changeUserPassSchema),
    defaultValues: {
      password: "",
      passwordRepeat: "",
    },
  });

  const handleSave = (d: { password: string; passwordRepeat: string }) => {
    if (P.userId == null) return;

    P.onSave(d.password);
  };

  function onClose() {
    reset();
    P.onClose();
  }

  return (
    <Dialog open={P.userId != null} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>تغییر رمز عبور</DialogTitle>
      <DialogContent>
        <Box
          component={"form"}
          sx={{ pt: 2, display: "flex", flexDirection: "column", gap: 2 }}
          onSubmit={handleSubmit(handleSave)}
        >
          <TextField
            label="رمز عبور جدید"
            type="password"
            fullWidth
            variant="outlined"
            {...register("password")}
            error={!!errors.password}
            helperText={errors.password?.message}
          />
          <TextField
            label="تکرار رمز عبور"
            type="password"
            fullWidth
            variant="outlined"
            {...register("passwordRepeat")}
            error={!!errors.passwordRepeat}
            helperText={errors.passwordRepeat?.message}
          />
          <DialogActions>
            <Button onClick={onClose}>انصراف</Button>
            <Button type="submit" variant="contained">
              ذخیره
            </Button>
          </DialogActions>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
