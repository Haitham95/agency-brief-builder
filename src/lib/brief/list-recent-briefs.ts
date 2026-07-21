import { getPool } from "@/lib/db/client";
import type { StoredBrief } from "@/types";

import { BRIEF_COLUMNS, toStoredBrief, type BriefRow } from "./brief-row";

export async function listRecentBriefs(limit = 5): Promise<StoredBrief[]> {
  const { rows } = await getPool().query<BriefRow>(
    `select ${BRIEF_COLUMNS} from briefs order by created_at desc limit $1`,
    [limit],
  );

  return rows.map(toStoredBrief);
}
