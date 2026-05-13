import { toast } from "react-toastify";
import { urlBase64ToUint8Array } from "../clientUtils";

export async function generatePushSub(
  vapidPublicKey?: string,
  checkFromBefore = false
) {
  const serviceWorkerSupported = "serviceWorker" in navigator,
    pushNotifSupported = "PushManager" in window,
    vapidKeyExists = vapidPublicKey != undefined;

  if (serviceWorkerSupported) {
    console.info("service worker supported");
  } else {
    console.error("service worker not supported");
  }

  if (pushNotifSupported) {
    console.info("push notification supported");
  } else {
    console.error("push notification not supported");
  }

  if (vapidKeyExists) {
    console.info("vapid key exists");
  } else {
    console.error("vapid key not exits");
  }

  if (!(serviceWorkerSupported && pushNotifSupported && vapidKeyExists)) {
    return "not-supported";
  }

  //: check if permission granted
  const granted = Notification.permission;

  if (granted != "granted") {
    const newGranted = await Notification.requestPermission();

    if (newGranted == "denied" || newGranted == "default") {
      toast.error("دسترسی فرستادن اعلانات داده نشده است.");
      return "not-granted" as const;
    }
  }

  const registration = await navigator.serviceWorker.ready;

  if (checkFromBefore) {
    const sub = await registration.pushManager.getSubscription();

    if (sub != null) {
      const serializedSub = JSON.parse(JSON.stringify(sub)) as PushSubscription;
      return serializedSub;
    }
  }

  const sub = await subscribe(registration, vapidPublicKey);
  if (sub == null) {
    return "not-supported";
  }

  const serializedSub = JSON.parse(JSON.stringify(sub)) as PushSubscription;

  console.info("PUSH NOTIF SUB CREATED SUCCESSFULLY!");

  return serializedSub;
}

async function subscribe(
  registration: ServiceWorkerRegistration,
  vapidPublicKey: string,
  timeoutMs = 3000
): Promise<PushSubscription | null> {
  const timeoutPromise = new Promise<null>((resolve) => {
    setTimeout(() => resolve(null), timeoutMs);
  });

  const subscribePromise = registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
  });

  return Promise.race([subscribePromise, timeoutPromise]);
}
