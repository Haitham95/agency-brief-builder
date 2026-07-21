import type { StoredBrief } from "@/types";

export type RecentBriefsProps = {
  briefs: StoredBrief[];
  currentId?: string;
};
