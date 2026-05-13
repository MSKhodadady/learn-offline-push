import { Manager } from "./manager";

export type PushNotificationSubscription = {
  subJson: string;
  userId: number;
  validUntil: Date;
};

export const pushNotificationSubscriptions =
  new Manager<PushNotificationSubscription>(
    Manager.getPath("push-notifs.json"),
    []
  );
