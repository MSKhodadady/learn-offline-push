import {
  DeleteIcon,
  EditTwoToneIcon,
  HistoryEduOutlinedIcon,
} from "@/components/icons";
import { Activity, ActivityApproval } from "@/db/activities";
import { IdCreatedAt } from "@/db/manager";
import { date2HHmm, has24HoursPassed, minutes2HHmmStr } from "@/lib/date";
import { GetActivityAttachment } from "@/lib/db/getFunctions";
import { BookmarkAdded, BookmarkAddedOutlined } from "@mui/icons-material";
import {
  Button,
  Card,
  CardContent,
  IconButton,
  Typography,
} from "@mui/material";
import { AttachmentViewer } from "./AttachmentViewer";

export function ActivityCard(P: {
  activity: IdCreatedAt<Activity>;
  approval?: ActivityApproval;
  attachments?: GetActivityAttachment[];

  isOffline?: { date: Date };
  onClickDel?(): void;
  onClickEdit?(): void;
  delBtnLoading?: boolean;
  onClickApprove?(): void;
  onDeleteApproval?(actId: number): void;
}) {
  return (
    <Card key={P.activity.id}>
      <CardContent className="flex flex-col gap-2">
        <div className="flex justify-between">
          <Typography variant="h3" whiteSpace="pre-wrap" fontSize={"1.1rem"}>
            <span>{P.activity.description}</span>
          </Typography>
          {P.isOffline != undefined && (
            <span className="italic">
              {new Date(P.isOffline.date).toLocaleDateString("fa-IR")}
            </span>
          )}
        </div>

        <Typography variant="h4" fontSize={"1rem"}>
          زمان مفید: {minutes2HHmmStr(P.activity.beneficialMinutes)} - از{" "}
          {date2HHmm(P.activity.timeStart)} تا {date2HHmm(P.activity.timeEnd)}
        </Typography>

        {P.approval && (
          <div className="rounded-full w-full p-3 border border-slate-300 flex items-center">
            <span className="grow">
              نظر مدیر: {P.approval.descriptivePhrase}
            </span>

            <span>
              {P.approval.approved ? (
                <BookmarkAdded />
              ) : (
                <BookmarkAddedOutlined />
              )}
            </span>

            {P.onDeleteApproval != undefined && (
              <span className="border-s border-s-slate-200 ms-4">
                <IconButton
                  color="error"
                  onClick={() => {
                    if (P.approval) {
                      P.onDeleteApproval?.(P.activity.id);
                    }
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              </span>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2">
          {P.attachments?.map((i, index) => (
            <div key={index} className="border border-gray-300 p-2 rounded">
              <AttachmentViewer link={i.link} memType={i.fileType} />
            </div>
          ))}
        </div>

        <div className="flex justify-end">
          {P.onClickDel != undefined && (
            <Button
              color="error"
              type="button"
              onClick={P.onClickDel}
              loading={P.delBtnLoading}
            >
              <DeleteIcon />
            </Button>
          )}

          {P.onClickEdit != undefined &&
            !has24HoursPassed(P.activity.createdAt) && (
              <Button color="success" type="button" onClick={P.onClickEdit}>
                <EditTwoToneIcon />
              </Button>
            )}

          {P.onClickApprove != undefined && P.approval && (
            <IconButton onClick={P.onClickApprove}>
              <HistoryEduOutlinedIcon />
            </IconButton>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
