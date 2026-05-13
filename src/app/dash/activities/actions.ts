"use server";

import { activitiesManager } from "@/db/activities";
import { withAuth } from "@/lib/auth/withAuth";
import { ACTIVITY_UPLOAD_FORM_DATA_KEY, RES } from "@/lib/constants";
import { combineDateAndTime, has24HoursPassed } from "@/lib/date";
import {
  deleteFile,
  generateFileName,
  getMaxFileSizeBytes,
  upload,
} from "@/lib/files/monolith";
import { activitySchema, ActivitySchemaType } from "@/lib/zod/activitySchema";

export async function createActivityAction(
  currentDayGreg: Date,
  data: ActivitySchemaType,
  formData: FormData
) {
  return withAuth(async (p) => {
    const d = activitySchema.parse(data);
    const { beneficialTime, startTime, endTime } = d,
      bH = beneficialTime.getHours(),
      bM = beneficialTime.getMinutes();

    //: upload files
    const files = formData
      .getAll(ACTIVITY_UPLOAD_FORM_DATA_KEY)
      .filter((i) => typeof i != "string");

    const maxFileSize = getMaxFileSizeBytes();
    const uploadedFileNames = await Promise.all(
      files.map((i) => {
        //: check max file size
        if (i.size > maxFileSize) {
          return null;
        }

        try {
          const filenameToUpload = generateFileName(i.name, p.username);
          upload(i, filenameToUpload);
          return { fileName: filenameToUpload, fileType: i.type };
        } catch (error) {
          console.error(error);
          return null;
        }
      })
    );

    activitiesManager.insert({
      beneficialMinutes: bH * 60 + bM,
      description: d.description,
      timeStart: combineDateAndTime(currentDayGreg, startTime),
      timeEnd: combineDateAndTime(currentDayGreg, endTime),
      userId: p.user_id,
      ActivityApproval: [],
      ActivityAttachment: uploadedFileNames.filter(Boolean).map((i) => i!),
    });

    return RES.success;
  });
}

export async function delActivityAction(id: number) {
  return withAuth(async (p) => {
    const a = activitiesManager.data.find(
      (i) => i.id == id && i.userId == p.user_id
    );
    if (a == null) return RES.success;

    await Promise.all(
      a.ActivityAttachment.map(async (i) => {
        try {
          await deleteFile(i.fileName);
        } catch (error) {
          console.error(
            `activityId ${a.id}-fileName:${i.fileName}-file cannot be deleted- cause: `,
            error
          );
        }
      })
    );

    activitiesManager.delete(a.id);

    return RES.success;
  });
}

export async function editActivityAction(
  id: number,
  data: ActivitySchemaType,
  newFilesFD: FormData
) {
  return withAuth(async (p) => {
    const { user_id } = p;

    const pre = activitiesManager.data.find(
      (i) => i.id == id && i.userId == p.user_id
    );
    if (pre == null) return RES.badReq;
    if (has24HoursPassed(pre.timeStart)) return RES.badReq;

    const d = activitySchema.parse(data);

    //: upload files
    const maxFileSize = getMaxFileSizeBytes();
    const files = newFilesFD
      .getAll(ACTIVITY_UPLOAD_FORM_DATA_KEY)
      .filter((i) => typeof i != "string");

    const uploadedFileNames = (
      await Promise.all(
        files.map((i) => {
          //: check max file size
          if (i.size > maxFileSize) {
            return null;
          }

          try {
            const filenameToUpload = generateFileName(i.name, p.username);
            upload(i, filenameToUpload);
            return { fileName: filenameToUpload, fileType: i.type };
          } catch (error) {
            console.error(error);
            return null;
          }
        })
      )
    ).filter((i) => i != null);

    const { beneficialTime } = d,
      bH = beneficialTime.getHours(),
      bM = beneficialTime.getMinutes();

    activitiesManager.update(pre.id, {
      ...pre,
      beneficialMinutes: bH * 60 + bM,
      description: d.description,
      timeStart: combineDateAndTime(pre.timeStart, d.startTime),
      timeEnd: combineDateAndTime(pre.timeEnd, d.endTime),
      ActivityAttachment: [...pre.ActivityAttachment, ...uploadedFileNames],
    });

    return RES.success;
  });
}

export async function delActivityAttachmentAction(
  actId: number,
  fileName: string
) {
  return withAuth(async (p) => {
    const a = activitiesManager.data
      .find((i) => i.id == actId && i.userId == p.user_id)
      ?.ActivityAttachment.find((i) => i.fileName == fileName);

    if (a == null) return RES.badReq;

    try {
      await deleteFile(a.fileName);
    } catch (error) {
      console.error(
        `activityId ${actId}-fileName:${a.fileName}file cannot be deleted- cause: `,
        error
      );
    }

    activitiesManager.update(actId, (i) => ({
      ...i,
      ActivityAttachment: i.ActivityAttachment.filter(
        (i) => i.fileName != fileName
      ),
    }));

    return RES.success;
  });
}
