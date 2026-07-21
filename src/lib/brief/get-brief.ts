import { z } from "zod";

import { getPool } from "@/lib/db/client";
import type { StoredBrief } from "@/types";

import { BRIEF_COLUMNS, toStoredBrief, type BriefRow } from "./brief-row";

export async function getBrief(id: string): Promise<StoredBrief | null> {
  // A non-uuid would make Postgres raise 22P02; a bad URL is a 404, not a 500.
  if (!z.uuid().safeParse(id).success) return null;

  const { rows } = await getPool().query<BriefRow>(
    `select ${BRIEF_COLUMNS} from briefs where id = $1`,
    [id],
  );

  return rows[0] ? toStoredBrief(rows[0]) : null;
}
