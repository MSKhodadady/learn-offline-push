import z from "zod";

export const notifSchema = z.object({
  title: z.string().min(3, "کوتاه است."),
  description: z.string(),
  validUntil: z.date(),
});

export type NotifSchemaType = z.infer<typeof notifSchema>;
