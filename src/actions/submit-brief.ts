"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { createBrief } from "@/lib/brief";
import { checkRateLimit } from "@/lib/rate-limit";
import { briefFormSchema } from "@/lib/schemas";
import type { BriefFormState, BriefFormValues } from "@/types";

export async function submitBrief(
  _previous: BriefFormState,
  formData: FormData,
): Promise<BriefFormState> {
  const text = (field: string) => String(formData.get(field) ?? "");

  const values: BriefFormValues = {
    companyName: text("companyName"),
    sector: text("sector"),
    objective: text("objective"),
    audience: text("audience"),
    neededServices: formData.getAll("neededServices").map(String),
    budgetRange: text("budgetRange"),
    desiredDeadline: text("desiredDeadline"),
  };

  // Checked before any work: the form is public and each brief costs a model call.
  // x-forwarded-for is only trustworthy when the proxy in front of us sets it.
  const forwardedFor = (await headers()).get("x-forwarded-for");
  const client = forwardedFor?.split(",")[0]?.trim() || "unknown";

  if (!checkRateLimit(`brief:${client}`, 5, 60_000)) {
    return {
      message: "That is a lot of briefs at once. Please wait a minute and try again.",
      values,
    };
  }

  const parsed = briefFormSchema.safeParse(values);

  if (!parsed.success) {
    return { fieldErrors: z.flattenError(parsed.error).fieldErrors, values };
  }

  const result = await createBrief(parsed.data);

  if (!result.ok) {
    return { message: result.error.message, values };
  }

  redirect(`/brief/${result.data.id}`);
}
