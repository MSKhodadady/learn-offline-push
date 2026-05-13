"use server";

import { adminNotifs } from "@/db/adminNotif";
import { pushNotificationSubscriptions } from "@/db/pushNotificationSubscription";
import { users } from "@/db/user";
import { hashPassword } from "@/lib/auth/passHash";
import { withAuth } from "@/lib/auth/withAuth";
import { RES } from "@/lib/constants";

export async function updateCurrentUserInfoAction(
  fullName: string,
  username: string
) {
  return withAuth(async (p) => {
    users.update(p.user_id, (d) => ({
      ...d,
      fullName,
      username,
    }));

    return RES.success;
  });
}

export async function changeCurrentUserPasswordAction(newPassword: string) {
  return withAuth(async (p) => {
    const hashedPassword = await hashPassword(newPassword);

    users.update(p.user_id, (d) => ({
      ...d,
      password: hashedPassword,
    }));

    return RES.success;
  });
}

export async function getNotifsAction() {
  return withAuth(async (p) => {
    const date = new Date();
    const notifs = adminNotifs.data.filter(
      (i) => i.validUntil >= date && i.createdAt <= date
    );

    return notifs;
  });
}

export async function getPushSubsAction(sub: PushSubscription) {
  return withAuth(async (p) => {
    if (p.sub_id == null) return true;

    const res =
      pushNotificationSubscriptions.data.find(
        (i) => i.subJson == JSON.stringify(sub) && i.id == p.sub_id
      ) ?? null;

    return res != null;
  });
}
