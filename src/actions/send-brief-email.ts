"use server";

import { headers } from "next/headers";

import { getBrief } from "@/lib/brief";
import { buildBriefEmail, createMailer } from "@/lib/mail";
import { checkRateLimit } from "@/lib/rate-limit";
import { sendBriefEmailSchema } from "@/lib/schemas";
import type { EmailFormState } from "@/types";

export async function sendBriefEmail(
  _previous: EmailFormState,
  formData: FormData,
): Promise<EmailFormState> {
  const parsed = sendBriefEmailSchema.safeParse({
    briefId: String(formData.get("briefId") ?? ""),
    email: String(formData.get("email") ?? ""),
  });

  if (!parsed.success) {
    return { status: "error", message: "Enter a valid email address." };
  }

  const forwardedFor = (await headers()).get("x-forwarded-for");
  const client = forwardedFor?.split(",")[0]?.trim() || "unknown";

  // Tighter than the brief form: this endpoint sends mail to an address the
  // caller chooses, so it must not become a way to spam a third party.
  if (!checkRateLimit(`email:${client}`, 3, 300_000)) {
    return {
      status: "error",
      message: "Too many emails from here. Please wait a few minutes.",
    };
  }

  const brief = await getBrief(parsed.data.briefId);

  if (!brief) {
    return { status: "error", message: "That brief could not be found." };
  }

  try {
    await createMailer().send(buildBriefEmail(brief, parsed.data.email));
  } catch (error) {
    console.error("[actions/send-brief-email] send failed", error);
    return { status: "error", message: "We could not send that just now." };
  }

  return { status: "sent", message: `Sent to ${parsed.data.email}.` };
}
