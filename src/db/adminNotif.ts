import { Manager } from "./manager";

export type AdminNotif = {
  title: string;
  description: string;
  validUntil: Date;
  creatorAdminId: number;
};

export const adminNotifs = new Manager<AdminNotif>(
  Manager.getPath("admin-notif.json"),
  []
);
