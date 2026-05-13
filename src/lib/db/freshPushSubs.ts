import { pushNotificationSubscriptions } from "@/db/pushNotificationSubscription";

export async function freshPushSubs() {
  pushNotificationSubscriptions.data
    .filter((i) => i.validUntil.getTime() < Date.now())
    .forEach((i) => {
      pushNotificationSubscriptions.delete(i.id);
    });
}
