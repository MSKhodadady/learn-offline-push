"use client";
import { CloseIcon } from "@/components/icons";
import { PerDatePicker } from "@/components/PerDatePicker";
import { SlideUpTransition } from "@/components/SlideTransition";
import { RES } from "@/lib/constants";
import { useRunAction } from "@/lib/hooks/useRunAction";
import { qKeys } from "@/lib/query/keys";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AppBar,
  Button,
  Dialog,
  IconButton,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { createNotifsAction } from "./action";
import { notifSchema, NotifSchemaType } from "./schema";

export function AddAdminNotifDialog(P: { open: boolean; onClose(): void }) {
  const { actionRunner, queryClient } = useRunAction();

  function onClose() {
    P.onClose();
  }

  return (
    <Dialog
      open={P.open}
      onClose={onClose}
      fullScreen
      slots={{ transition: SlideUpTransition }}
    >
      <AppBar sx={{ position: "relative" }}>
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            onClick={onClose}
            aria-label="close"
          >
            <CloseIcon />
          </IconButton>
          <Typography
            sx={{ ml: 2, flex: 1 }}
            variant="h2"
            className="text-base!"
          >
            ایجاد اعلان برای کاربران
          </Typography>
        </Toolbar>
      </AppBar>

      {P.open && (
        <AddAdminNotifForm
          onSubmit={async (d, formReset) => {
            const res = await actionRunner(() => createNotifsAction(d));
            if (res == RES.success) {
              toast.success("اعلان ثبت شد.");
              queryClient.invalidateQueries({
                queryKey: qKeys.notifs.ROOT,
              });
              formReset();
              onClose();
            }
          }}
        />
      )}
    </Dialog>
  );
}

function AddAdminNotifForm(P: {
  onSubmit(d: NotifSchemaType, formReset: () => void): Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    control,
    reset,
  } = useForm({
    resolver: zodResolver(notifSchema),
    defaultValues: {
      description: "",
      title: "",
      validUntil: new Date(),
    },
  });

  return (
    <form
      className="flex flex-col gap-4 p-4"
      onSubmit={handleSubmit(async (d) => P.onSubmit(d, reset))}
    >
      <TextField
        label="عنوان"
        {...register("title")}
        error={!!errors.title}
        helperText={errors.title?.message}
      />

      <TextField
        multiline
        label="توضیحات"
        rows={2}
        {...register("description")}
        error={!!errors.description}
        helperText={errors.description?.message}
      />

      <Controller
        control={control}
        name="validUntil"
        render={({ field }) => {
          const { value, ...other } = field;
          return (
            <PerDatePicker
              label="نمایش تا تاریخ"
              {...other}
              value={value as Date}
              slotProps={{
                textField: {
                  helperText: errors.validUntil?.message,
                  error: !!errors.validUntil,
                },
              }}
            />
          );
        }}
      />

      <Button
        type="submit"
        autoFocus
        variant="contained"
        loading={isSubmitting}
      >
        ثبت
      </Button>
    </form>
  );
}
