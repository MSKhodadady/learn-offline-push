"use server";

import { activitiesManager } from "@/db/activities";
import { withAuth, withAuthAdmin } from "@/lib/auth/withAuth";
import { RES } from "@/lib/constants";
import { formatDateToYYYYMMDD } from "@/lib/date";
import { getDownloadLink } from "@/lib/files/monolith";
import {
  approveActivitySchema,
  ApproveActivitySchemaType,
} from "@/lib/zod/activitySchema";

export async function getUserDataAction(currentDate: Date, userId: number) {
  return withAuth(async (p) => {
    const activities = activitiesManager.data.filter(
      (i) =>
        formatDateToYYYYMMDD(i.timeStart) ==
          formatDateToYYYYMMDD(currentDate) && i.userId == userId
    );

    const acts = await Promise.all(
      activities.map(async (i) => ({
        ...i,
        attachments: await Promise.all(
          i.ActivityAttachment.map(async ({ fileName, fileType }) => {
            const link = getDownloadLink(fileName);

            return { link, fileType, fileName };
          })
        ),
      }))
    );

    return { activities: acts };
  }, true);
}

export async function createActivityApprovalAction(
  d: ApproveActivitySchemaType,
  activityId: number
) {
  return withAuth(async (p) => {
    //
    const { approved, descriptive_phrase } =
      await approveActivitySchema.parseAsync(d);

    // check previous approvals
    const act = activitiesManager.data.find((i) => i.id == activityId);

    const approval = act?.ActivityApproval?.[0];

    if (act == undefined || approval != undefined) {
      return RES.badReq;
    }

    activitiesManager.update(activityId, (d) => ({
      ...d,
      ActivityApproval: [
        {
          approved,
          descriptivePhrase: descriptive_phrase,
          description: "",
        },
      ],
    }));

    return RES.success;
  }, true);
}

export async function delActivityApprovalAction(activityId: number) {
  return withAuthAdmin(async (p) => {
    activitiesManager.update(activityId, (d) => ({
      ...d,
      ActivityApproval: [],
    }));

    return RES.success;
  });
}
