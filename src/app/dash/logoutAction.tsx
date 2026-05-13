"use server";

import { pushNotificationSubscriptions } from "@/db/pushNotificationSubscription";
import { verifyJWT } from "@/lib/auth/jwt";
import { TOKEN_COOKIE_NAME } from "@/lib/constants";
import { cookies } from "next/headers";

export async function logoutAction() {
  const cks = await cookies();

  //: remove sub if exists
  const payload = await verifyJWT(cks.get(TOKEN_COOKIE_NAME)?.value);
  if (payload && payload.sub_id) {
    const x = pushNotificationSubscriptions.data.find(
      (i) => i.id == payload.sub_id && i.userId == payload.user_id
    );
    if (x) {
      pushNotificationSubscriptions.delete(x.id);
    }
  }

  cks.delete(TOKEN_COOKIE_NAME);
}
