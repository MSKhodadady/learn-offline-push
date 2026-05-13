"use server";

import { pushNotificationSubscriptions } from "@/db/pushNotificationSubscription";
import { users } from "@/db/user";
import { cookies } from "next/headers";
import { generateJWT } from "../auth/jwt";
import { verifyPassword } from "../auth/passHash";
import { RES, TOKEN_COOKIE_NAME } from "../constants";
import { freshPushSubs } from "../db/freshPushSubs";
import { getDisabledUsers } from "../server/getDisabledUsers";
import { LoginType, loginUserSchema } from "../zod/userSchema";

export async function loginAction(
  P: LoginType,
  subscription: PushSubscription | null
): Promise<"not-correct" | "success" | "server-err"> {
  try {
    const d = loginUserSchema.parse(P);

    const u = users.data.find((i) => i.username == P.username);

    if (u) {
      const passHashVerify = await verifyPassword(P.password, u.password);
      if (!passHashVerify) {
        return "not-correct";
      }

      const disabledUsers = await getDisabledUsers();
      const isUserDisabled = disabledUsers.find((du) => du.id == u.id);

      if (isUserDisabled) return "not-correct";

      const _maxAge = Number(process.env.TOKEN_EXPIRE_SECONDS),
        maxAge = isNaN(_maxAge) ? 86400 : _maxAge;

      async function setSubScription() {
        if (subscription == null || u == null) {
          return null;
        }

        await freshPushSubs();

        const validUntil = new Date(Date.now() + maxAge * 1000);

        const newId = pushNotificationSubscriptions.insert({
          subJson: JSON.stringify(subscription),
          userId: u.id,
          validUntil,
        });

        return newId;
      }

      const subId = await setSubScription();

      //: generate token
      const token = await generateJWT(
        {
          username: u.username,
          user_id: u.id,
          isAdmin: u.isAdmin,
          full_name: u.fullName,
          sub_id: subId,
        },
        process.env.TOKEN_EXPIRE_STR ?? "24h"
      );

      const cks = await cookies();

      cks.set({
        name: TOKEN_COOKIE_NAME,
        value: token,
        path: "/",
        maxAge,
        httpOnly: process.env.NODE_ENV == "production",
      });

      return RES.success;
    } else {
      return "not-correct";
    }
  } catch (error) {
    console.error(error);
    return RES.serverErr;
  }
}
