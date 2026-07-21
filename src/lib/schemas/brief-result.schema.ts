import { z } from "zod";

export const briefSummarySchema = z.object({
  executiveSummary: z.string().trim().min(20).max(1200),
  keyChallenge: z.string().trim().min(10).max(600),
  proposedApproach: z.string().trim().min(20).max(1200),
  estimatedScope: z.string().trim().min(10).max(600),
});

/**
 * The contract every AI provider must satisfy. Non-strict on purpose: extra keys
 * from a chatty model are stripped rather than rejected, but nothing reaches the
 * database or the UI unless it parses cleanly here.
 */
export const briefResultSchema = z.object({
  summary: briefSummarySchema,
  discoveryQuestions: z
    .array(z.string().trim().min(10).max(300))
    .min(4, "At least 4 discovery questions are required")
    .max(6, "No more than 6 discovery questions are allowed"),
});

export type BriefSummary = z.infer<typeof briefSummarySchema>;
export type BriefResult = z.infer<typeof briefResultSchema>;
