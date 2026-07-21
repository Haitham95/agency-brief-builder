import type { BeyondXService, BudgetRange } from "@/lib/constants";
import type { BriefResult } from "@/lib/schemas";
import type { StoredBrief } from "@/types";

export type BriefRow = {
  id: string;
  company_name: string;
  sector: string;
  objective: string;
  audience: string;
  needed_services: BeyondXService[];
  budget_range: BudgetRange;
  desired_deadline: string;
  result: BriefResult;
  provider: string;
  created_at: Date;
};

/**
 * `desired_deadline` is read as text: node-postgres turns a `date` into a local
 * midnight Date, which shifts the calendar day west of UTC.
 */
export const BRIEF_COLUMNS = `
  id,
  company_name,
  sector,
  objective,
  audience,
  needed_services,
  budget_range,
  to_char(desired_deadline, 'YYYY-MM-DD') as desired_deadline,
  result,
  provider,
  created_at
`;

export function toStoredBrief(row: BriefRow): StoredBrief {
  return {
    id: row.id,
    createdAt: row.created_at.toISOString(),
    provider: row.provider,
    result: row.result,
    input: {
      companyName: row.company_name,
      sector: row.sector,
      objective: row.objective,
      audience: row.audience,
      neededServices: row.needed_services,
      budgetRange: row.budget_range,
      desiredDeadline: row.desired_deadline,
    },
  };
}
