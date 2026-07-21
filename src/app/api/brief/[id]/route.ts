import { NextResponse } from "next/server";

import { getBrief } from "@/lib/brief";
import type { ApiResponse, StoredBrief } from "@/types";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const brief = await getBrief((await params).id);

  if (!brief) {
    const body: ApiResponse<StoredBrief> = {
      ok: false,
      error: { code: "NOT_FOUND", message: "Brief not found." },
    };

    return NextResponse.json(body, { status: 404 });
  }

  const body: ApiResponse<StoredBrief> = { ok: true, data: brief };

  return NextResponse.json(body);
}
