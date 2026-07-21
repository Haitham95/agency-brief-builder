import { generateBrief } from "@/lib/ai";
import { getPool } from "@/lib/db/client";
import type { BriefFormInput } from "@/lib/schemas";
import type { ApiResponse, StoredBrief } from "@/types";

import { BRIEF_COLUMNS, toStoredBrief, type BriefRow } from "./brief-row";

const GENERIC_FAILURE =
  "We could not build your brief just now. Please try again in a moment.";

/**
 * Generate a brief and persist it with the answers it came from. Never throws:
 * every caller gets the response envelope, and driver errors — which can carry
 * connection details — stay in the server log.
 */
export async function createBrief(
  input: BriefFormInput,
): Promise<ApiResponse<StoredBrief>> {
  try {
    const { result, provider } = await generateBrief(input);

    const { rows } = await getPool().query<BriefRow>(
      `insert into briefs (
         company_name, sector, objective, audience,
         needed_services, budget_range, desired_deadline,
         result, provider
       )
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       returning ${BRIEF_COLUMNS}`,
      [
        input.companyName,
        input.sector,
        input.objective,
        input.audience,
        input.neededServices,
        input.budgetRange,
        input.desiredDeadline,
        result,
        provider,
      ],
    );

    return { ok: true, data: toStoredBrief(rows[0]) };
  } catch (error) {
    console.error("[lib/brief] createBrief failed", error);
    return { ok: false, error: { code: "INTERNAL", message: GENERIC_FAILURE } };
  }
}
