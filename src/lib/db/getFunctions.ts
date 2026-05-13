import { activitiesManager } from "@/db/activities";
import { ErrTypes } from "../constants";
import { formatDateToYYYYMMDD } from "../date";
import { getDownloadLink } from "../files/monolith";

export async function selectUserActivities(date: string, userId: number) {
  const acts = activitiesManager.data.filter(
    (i) => i.userId == userId && date == formatDateToYYYYMMDD(i.timeEnd)
  );

  return Promise.all(
    acts.map(async (i) => ({
      ...i,
      attachments: await Promise.all(
        i.ActivityAttachment.map(async ({ fileName, fileType }) => {
          const link = getDownloadLink(fileName);

          return {
            link,
            fileType,
            fileName,
            activityId: i.id,
          } satisfies GetActivityAttachment;
        })
      ),
    }))
  );
}

export type GetActivity = Exclude<
  Awaited<ReturnType<typeof selectUserActivities>>,
  ErrTypes
>[number];

export type GetActivityAttachment = {
  link: string;
  fileType: string;
  fileName: string;
  activityId: number;
};
