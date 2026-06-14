import { NextResponse } from "next/server";
import { syncResults } from "@/lib/providers/sync";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Pulls live/finished scores from the football API into Supabase.
 * Protected by CRON_SECRET — Vercel Cron sends it as a Bearer token; manual
 * calls may pass ?secret=... instead.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = request.headers.get("authorization");
    const url = new URL(request.url);
    const provided = auth?.replace("Bearer ", "") ?? url.searchParams.get("secret");
    if (provided !== secret) {
      return NextResponse.json({ ok: false, message: "Unauthorized" }, { status: 401 });
    }
  }

  const result = await syncResults();
  return NextResponse.json(result, { status: result.ok ? 200 : 500 });
}
