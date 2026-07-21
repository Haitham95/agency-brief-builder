import { z } from "zod";

import { BEYOND_X_SERVICES, BeyondXService, BudgetRange } from "@/lib/constants";
import { isoDateInYears, todayIso } from "@/lib/utils";

/**
 * The only accepted shape of client input. Strict: unknown keys are rejected
 * rather than silently ignored, so a tampered payload fails loudly.
 *
 * `.trim()` precedes every length check so whitespace cannot satisfy a minimum.
 */
export const briefFormSchema = z.strictObject({
  companyName: z
    .string()
    .trim()
    .min(2, "Company name must be at least 2 characters")
    .max(50, "Company name must not exceed 50 characters"),

  sector: z
    .string()
    .trim()
    .min(2, "Sector/Industry is required")
    .max(50, "Sector must not exceed 50 characters"),

  objective: z
    .string()
    .trim()
    .min(10, "Please describe your objective in at least 10 characters")
    .max(1000, "Objective must not exceed 1000 characters"),

  audience: z
    .string()
    .trim()
    .min(5, "Target audience description is required")
    .max(500, "Target audience must not exceed 500 characters"),

  neededServices: z
    .array(z.enum(BeyondXService, { error: "Unknown service selected" }))
    .min(1, "Please select at least one required service")
    .max(BEYOND_X_SERVICES.length, "Too many services selected")
    .refine(
      (services) => new Set(services).size === services.length,
      "Each service can only be selected once",
    ),

  budgetRange: z.enum(BudgetRange, { error: "Please select a budget range" }),

  // Piped rather than chained: the range checks must not run — and pile on a
  // second error — when the value is not a date in the first place.
  desiredDeadline: z.iso.date("Enter a valid date").pipe(
    z
      .string()
      .refine((value) => value >= todayIso(), "Deadline cannot be in the past")
      .refine(
        (value) => value <= isoDateInYears(5),
        "Deadline must be within 5 years",
      ),
  ),
});

export type BriefFormInput = z.infer<typeof briefFormSchema>;
