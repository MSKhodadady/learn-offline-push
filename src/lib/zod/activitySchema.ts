import z from "zod";
import { date2MinutesNum, dateEqual } from "../date";
import { descriptionValid, timeValid } from "./common";

export const timeRegex = /\d\d:\d\d/;

export const UNCHOSEN_TASK_ID = -2;
export const OTHER_TASK_ID = -1;

export const activitySchema = z
  .object({
    startTime: timeValid,
    endTime: timeValid,
    beneficialTime: timeValid,
    description: descriptionValid,
  })
  .superRefine((data, ctx) => {
    const et = new Date(data.endTime),
      st = new Date(data.startTime);

    // Check if endTime is after startTime
    if (et <= st) {
      ctx.addIssue({
        code: "custom",
        message: "زمان پایان باید بعد از زمان شروع باشد.",
        path: ["endTime"],
      });
    }

    // Check if both times are on the same day
    if (!dateEqual(st, et)) {
      ctx.addIssue({
        code: "custom",
        message: "زمان شروع و پایان باید در یک روز باشند.",
        path: ["endTime"],
      });
    }

    // Check if beneficialTime is less than or equal to duration
    const durationMinutes = (et.getTime() - st.getTime()) / (1000 * 60);
    const beneficialMinutes = date2MinutesNum(data.beneficialTime);

    if (beneficialMinutes > durationMinutes) {
      ctx.addIssue({
        code: "custom",
        message: "زمان مفید نمی‌تواند بیشتر از مدت زمان فعالیت باشد.",
        path: ["beneficialTime"],
      });
    }
  });

export type ActivitySchemaType = z.infer<typeof activitySchema>;

export const descriptivePhraseTypes = [
  "انتخاب کنید",
  "عالی",
  "خوب",
  "متوسط",
  "نیاز به تلاش بیشتر",
];

export const approveActivitySchema = z.object({
  approved: z.boolean("خالی"),
  descriptive_phrase: z
    .enum(descriptivePhraseTypes)
    .refine((v) => v != "انتخاب کنید", "یک مورد را انتخاب کنید."),
});

export type ApproveActivitySchemaType = z.infer<typeof approveActivitySchema>;
