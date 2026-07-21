import type { BriefFormInput, BriefResult } from "@/lib/schemas";

/** A submitted brief and its generated answer, as persisted. */
export type StoredBrief = {
  id: string;
  createdAt: string;
  provider: string;
  input: BriefFormInput;
  result: BriefResult;
};

