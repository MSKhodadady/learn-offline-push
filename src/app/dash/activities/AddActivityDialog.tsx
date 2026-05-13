"use client";

import { OfflineActivityManager } from "@/lib/client/offlineActivity";
import { ACTIVITY_UPLOAD_FORM_DATA_KEY, RES } from "@/lib/constants";
import { getStartEndDay } from "@/lib/date";
import { useLoading } from "@/lib/hooks/useLoading";
import { useRunAction } from "@/lib/hooks/useRunAction";
import { qKeys } from "@/lib/query/keys";
import { ActivitySchemaType } from "@/lib/zod/activitySchema";
import { CircularProgress } from "@mui/material";
import { ChangeEvent, useState } from "react";
import { toast } from "react-toastify";
import { createActivityAction } from "./actions";
import {
  ActivityDialogWrapper,
  AttachmentViewerCard,
  IconFileButtons,
  MainFrom,
} from "./ActivityDialogWrapper";

export function AddActivityDialog(P: {
  open: boolean;
  onClose(): void;
  maxFileSize?: number;
  isOnline: boolean;
}) {
  const { currentDate } = useRunAction();

  return (
    <ActivityDialogWrapper
      open={P.open}
      onClose={P.onClose}
      title={
        <>
          <div className="grow">
            ثبت فعالیت برای {currentDate.toDate().toLocaleDateString("fa-IR")}
          </div>

          {!P.isOnline && <div>ثبت آفلاین</div>}
        </>
      }
    >
      {P.open ? (
        <AddActivityForm
          onClose={P.onClose}
          maxFileSize={P.maxFileSize}
          isOnline={P.isOnline}
        />
      ) : (
        <div className="w-full flex justify-center items-center">
          <CircularProgress />
        </div>
      )}
    </ActivityDialogWrapper>
  );
}

function AddActivityForm(P: {
  onClose(): void;
  maxFileSize?: number;
  isOnline: boolean;
}) {
  const { loading, withLoading } = useLoading(),
    { actionRunner, queryClient, actionRunnerAwaited, currentDate } =
      useRunAction(),
    [pickedFiles, setPickedFiles] = useState(
      [] as { file: File; url: string }[]
    );

  function onClose() {
    pickedFiles.map((i) => URL.revokeObjectURL(i.url));
    setPickedFiles([]);
    P.onClose();
  }

  async function onSubmitOffline(d: ActivitySchemaType, formReset: () => void) {
    await withLoading(async () => {
      const newOnes = OfflineActivityManager.add({
        ...d,
        currentDate: currentDate.toDate(),
        index: OfflineActivityManager.getLastIndex() + 1,
      });
      formReset();
      onClose();
      queryClient.setQueryData(qKeys.offlineActs, newOnes);
    });
  }

  async function onSubmitOnline(d: ActivitySchemaType, formReset: () => void) {
    await withLoading(async () => {
      const formData = new FormData();

      pickedFiles.forEach((i) =>
        formData.append(ACTIVITY_UPLOAD_FORM_DATA_KEY, i.file)
      );

      const res = await actionRunner(() =>
        createActivityAction(currentDate.toDate(), d, formData)
      );
      if (res == RES.success) {
        toast.success("با موفقیت ثبت شد.");
        queryClient.invalidateQueries({
          queryKey: qKeys.activities(currentDate.toDate()),
        });
        formReset();
        onClose();
      }
    });
  }

  function onFileInputChange(e: ChangeEvent<HTMLInputElement>) {
    if (P.maxFileSize == undefined) return;
    const { files } = e.target;

    if (files && files.length > 0) {
      const f = files[0];

      if (f.size > P.maxFileSize) {
        toast.error("فایل بسیار بزرگ است.");
        return;
      }

      setPickedFiles((fs) => [
        ...fs,
        { file: files[0], url: URL.createObjectURL(files[0]) },
      ]);
    }
  }

  return (
    <>
      <MainFrom
        defaultValues={{
          beneficialTime: getStartEndDay(currentDate.toDate()).startOfDay,
          startTime: getStartEndDay(currentDate.toDate()).startOfDay,
          endTime: getStartEndDay(currentDate.toDate()).startOfDay,
          description: "",
        }}
        onSubmit={(d, formReset) => {
          if (P.isOnline) {
            return onSubmitOnline(d, formReset);
          } else {
            return onSubmitOffline(d, formReset);
          }
        }}
      />
      {P.isOnline && (
        <>
          <IconFileButtons
            onAddFile={(f) => {
              if (P.maxFileSize == undefined) return;
              if (f.size > P.maxFileSize) {
                toast.error("فایل بسیار بزرگ است.");
                return;
              }

              setPickedFiles((fs) => [
                ...fs,
                { file: f, url: URL.createObjectURL(f) },
              ]);
            }}
            loading={loading}
          />

          {pickedFiles.map((i, index) => (
            <AttachmentViewerCard
              fileName={i.file.name}
              onDel={() => {
                setPickedFiles((pfs) => {
                  URL.revokeObjectURL(i.url);
                  return pfs.filter((j) => j.file != i.file);
                });
              }}
              type={i.file.type}
              url={i.url}
              key={index}
            />
          ))}
        </>
      )}
    </>
  );
}
