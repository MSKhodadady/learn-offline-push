import { ACTIVITY_UPLOAD_FORM_DATA_KEY, RES } from "@/lib/constants";
import { minutesDiff2Date } from "@/lib/date";
import { type GetActivity } from "@/lib/db/getFunctions";
import { useRunAction } from "@/lib/hooks/useRunAction";
import { qKeys } from "@/lib/query/keys";
import { Divider, Typography } from "@mui/material";
import { useState } from "react";
import { toast } from "react-toastify";
import { delActivityAttachmentAction, editActivityAction } from "./actions";
import {
  ActivityDialogWrapper,
  AttachmentViewerCard,
  IconFileButtons,
  MainFrom,
  MainFromProps,
} from "./ActivityDialogWrapper";

export function UpdateActivityDialog(P: {
  open: GetActivity | null;
  onClose(): void;
  maxFileSize?: number;
}) {
  const { currentDate } = useRunAction();

  return (
    <ActivityDialogWrapper
      title={
        <>
          <div className="grow">
            ویرایش فعالیت برای
            {currentDate.toDate().toLocaleDateString("fa-IR")}
          </div>
        </>
      }
      open={P.open != null}
      onClose={P.onClose}
    >
      {P.open != null && (
        <UpdateActivityForm
          onClose={P.onClose}
          preValue={P.open}
          maxFileSize={P.maxFileSize}
          activityId={P.open.id}
        />
      )}
    </ActivityDialogWrapper>
  );
}

function UpdateActivityForm(P: {
  onClose(): void;
  preValue: GetActivity;
  maxFileSize?: number;
  activityId: number;
}) {
  const { actionRunner, loadingRunAction, queryClient, currentDate } =
      useRunAction(),
    [pickedFiles, setPickedFiles] = useState(
      [] as { file: File; url: string }[]
    ),
    [preFiles, setPreFiles] = useState(P.preValue.attachments);

  const onSubmit: MainFromProps["onSubmit"] = async (d, formReset) => {
    const fd = new FormData();

    pickedFiles.forEach((i) => {
      fd.append(ACTIVITY_UPLOAD_FORM_DATA_KEY, i.file);
    });

    const res = await actionRunner(() =>
      editActivityAction(P.preValue.id, d, fd)
    );
    if (res == RES.success) {
      toast.success("با موفقیت ثبت شد.");
      queryClient.invalidateQueries({
        queryKey: qKeys.activities(currentDate.toDate()),
      });
      formReset();
      P.onClose();
    }
  };

  return (
    <>
      <MainFrom
        defaultValues={{
          beneficialTime: minutesDiff2Date(P.preValue.beneficialMinutes),
          startTime: new Date(P.preValue.timeStart),
          endTime: new Date(P.preValue.timeEnd),
          description: P.preValue.description,
        }}
        onSubmit={onSubmit}
      />

      <Divider />

      <Typography variant="h4" gutterBottom>
        پیوست های فعلی
      </Typography>

      {preFiles.map((i, index) => (
        <AttachmentViewerCard
          key={index}
          onDel={async () => {
            const confirmed = confirm("آیا مطمئن به حذف هستید؟");
            if (!confirmed) return;

            const res = await actionRunner(() =>
              delActivityAttachmentAction(P.activityId, i.fileName)
            );

            if (res == RES.success) {
              toast.success("پیوست از فعالیت حذف شد.");
              setPreFiles((fs) => fs.filter((f) => f.fileName != i.fileName));

              queryClient.invalidateQueries({
                queryKey: qKeys.activities(currentDate.toDate()),
              });
            }
          }}
          type={i.fileType}
          url={i.link}
          delLoading={loadingRunAction}
        />
      ))}

      <Divider />

      <Typography variant="h4" gutterBottom>
        پیوست های جدید
      </Typography>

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
  );
}
