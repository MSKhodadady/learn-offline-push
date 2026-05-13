"use client";

import { SelectOptions } from "@/components/SelectOptions";
import { RES } from "@/lib/constants";
import { useRunAction } from "@/lib/hooks/useRunAction";
import { qKeys } from "@/lib/query/keys";
import {
  approveActivitySchema,
  descriptivePhraseTypes,
} from "@/lib/zod/activitySchema";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookmarkAdded, BookmarkAddedOutlined } from "@mui/icons-material";
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControlLabel,
} from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { createActivityApprovalAction } from "./actions";

export function ApproveActivityDialog(P: {
  activityId: number | null;
  chosenUser: number | null;
  onClose(): void;
}) {
  const {
      reset,
      control,
      formState: { errors, isSubmitting },
      handleSubmit,
    } = useForm({
      resolver: zodResolver(approveActivitySchema),
      defaultValues: {
        approved: false,
        descriptive_phrase: "انتخاب کنید",
      },
    }),
    { actionRunnerAwaited, queryClient, currentDate } = useRunAction();

  function onClose() {
    reset();
    P.onClose();
  }

  return (
    <Dialog
      open={P.activityId != null}
      onClose={onClose}
      fullWidth
      maxWidth="md"
    >
      <DialogTitle>ثبت نظر مدیر</DialogTitle>
      <DialogContent>
        <form
          className="grid grid-cols-1 md:grid-cols-[max-content___1fr] items-end gap-5"
          onSubmit={handleSubmit(async (d) => {
            if (P.activityId == null || P.chosenUser == null) return;
            const res = actionRunnerAwaited(
              await createActivityApprovalAction(d, P.activityId)
            );

            if (res == RES.success) {
              toast.success("با موفقیت ثبت شد.");
              queryClient.invalidateQueries({
                queryKey: qKeys.userDate(currentDate.toDate(), P.chosenUser),
              });
              onClose();
            }
          })}
        >
          <Controller
            control={control}
            name="approved"
            render={({ field }) => (
              <FormControlLabel
                label="تایید شده"
                control={
                  <Checkbox
                    {...field}
                    icon={<BookmarkAddedOutlined />}
                    checkedIcon={<BookmarkAdded />}
                  />
                }
              />
            )}
          />

          <Controller
            control={control}
            name="descriptive_phrase"
            render={({ field }) => (
              <SelectOptions
                options={descriptivePhraseTypes}
                label="عبارت توصیفی"
                innerProps={{
                  formControl: {
                    className: "grow",
                    error: !!errors.descriptive_phrase,
                  },
                  select: field,
                }}
                helperText={errors.descriptive_phrase?.message}
              />
            )}
          />
          <Button
            type="submit"
            variant="contained"
            className="md:col-start-2 md:justify-self-end md:w-[8rem]"
            loading={isSubmitting}
          >
            ثبت
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
