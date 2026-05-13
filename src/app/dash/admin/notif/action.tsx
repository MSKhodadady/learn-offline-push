"use server";
import { adminNotifs } from "@/db/adminNotif";
import { pushNotificationSubscriptions } from "@/db/pushNotificationSubscription";
import { withAuth } from "@/lib/auth/withAuth";
import { RES } from "@/lib/constants";
import { uniteUTCDate } from "@/lib/date";
import { sendNotif } from "@/lib/server/push";
import { notifSchema, type NotifSchemaType } from "./schema";

export async function createNotifsAction(d: NotifSchemaType) {
  return withAuth(async (p) => {
    const data = notifSchema.parse(d);

    const subs = pushNotificationSubscriptions.data;

    await Promise.all(
      subs.map(async (s) => {
        await sendNotif(s.subJson, data.title, data.description);
      })
    );

    adminNotifs.insert({
      title: data.title,
      description: data.description,
      validUntil: uniteUTCDate(data.validUntil),
      creatorAdminId: p.user_id,
    });

    return RES.success;
  });
}

export async function getNotifsByDateAction(date: Date) {
  return withAuth(async (p) => {
    const notifs = adminNotifs.data.filter(
      (i) => i.validUntil >= date && i.createdAt <= date
    );

    return notifs;
  });
}
