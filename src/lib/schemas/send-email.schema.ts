import { z } from "zod";

export const sendBriefEmailSchema = z.strictObject({
  briefId: z.uuid("That brief could not be found"),
  email: z.email("Enter a valid email address").max(254),
});

export type SendBriefEmailInput = z.infer<typeof sendBriefEmailSchema>;
