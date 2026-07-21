import type { BriefFormInput, BriefResult } from "@/lib/schemas";

/**
 * The port every AI provider implements. Swapping the mock for a real model is
 * a factory change, not a change to any caller.
 */
export type BriefProvider = {
  readonly name: string;
  generate(input: BriefFormInput): Promise<BriefResult>;
};
