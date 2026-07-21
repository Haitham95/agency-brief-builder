import { NextResponse } from "next/server";

import { listRecentBriefs } from "@/lib/brief";
import type { ApiResponse, StoredBrief } from "@/types";

/** Reads are served over HTTP; creating a brief goes through the server action. */
export async function GET() {
  const briefs = await listRecentBriefs();
  const body: ApiResponse<StoredBrief[]> = { ok: true, data: briefs };

  return NextResponse.json(body);
}
