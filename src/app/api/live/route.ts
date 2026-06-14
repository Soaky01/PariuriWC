import { getMatches } from "@/lib/dal/data";

export const dynamic = "force-dynamic";

/** Lightweight live-status poll for the header indicator. */
export async function GET() {
  try {
    const matches = await getMatches();
    const live = matches.filter((m) => m.status === "live");
    return Response.json({
      live: live.length,
      match: live[0]
        ? { id: live[0].id, home: live[0].home, away: live[0].away, minute: live[0].minute ?? null }
        : null,
    });
  } catch {
    return Response.json({ live: 0, match: null });
  }
}
