import { Manager } from "./manager";

export type Activity = {
  timeStart: Date;
  timeEnd: Date;
  userId: number;
  beneficialMinutes: number;
  description: string;
  ActivityAttachment: ActivityAttachment[];
  ActivityApproval: ActivityApproval[];
};

export type ActivityAttachment = {
  fileName: string;
  fileType: string;
};
export type ActivityApproval = {
  descriptivePhrase: string;
  approved: boolean;
  description: string;
};

export const activitiesManager = new Manager<Activity>(
  Manager.getPath("activities.json"),
  []
);
