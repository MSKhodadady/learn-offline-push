"use server";

import webPush from "web-push";
webPush.setVapidDetails(
  process.env.VAPID_SUBJECT ?? "",
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
);

export async function sendNotif(subJson: string, title: string, body: string) {
  await webPush.sendNotification(
    JSON.parse(subJson),
    JSON.stringify({
      title,
      body,
      icon: "/favicon.ico",
    })
  );
}
