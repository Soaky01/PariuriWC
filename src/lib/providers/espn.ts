import type { MatchStatus } from "@/lib/types";
import type { ProviderFixture } from "./types";

/**
 * ESPN's public (undocumented but long-stable) scoreboard endpoint. It covers
 * the full World Cup 2026 — group stage + knockouts, live + final scores —
 * for free, with no API key and no quota signup. One call returns all matches.
 */
const ESPN_URL =
  "https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/scoreboard" +
  "?dates=20260611-20260719&limit=500";

function mapState(state: string): MatchStatus {
  if (state === "in") return "live";
  if (state === "post") return "finished";
  return "scheduled";
}

interface EspnCompetitor {
  homeAway: "home" | "away";
  score?: string;
  team: { displayName: string };
}
interface EspnEvent {
  id: string;
  date?: string;
  status: {
    displayClock?: string;
    type: { state: string; name?: string; shortDetail?: string };
  };
  competitions: { competitors: EspnCompetitor[] }[];
}

export interface FetchResult {
  fixtures: ProviderFixture[];
  error?: string;
}

export async function fetchEspnFixtures(opts?: {
  revalidate?: number;
}): Promise<FetchResult> {
  try {
    const res = await fetch(ESPN_URL, {
      ...(opts?.revalidate
        ? { next: { revalidate: opts.revalidate } }
        : { cache: "no-store" as const }),
    });
    if (!res.ok) return { fixtures: [], error: `http ${res.status}` };
    const json = (await res.json()) as { events?: EspnEvent[] };

    const fixtures: ProviderFixture[] = [];
    for (const e of json.events ?? []) {
      const comp = e.competitions?.[0];
      if (!comp) continue;
      const home = comp.competitors.find((c) => c.homeAway === "home");
      const away = comp.competitors.find((c) => c.homeAway === "away");
      if (!home || !away) continue;

      const state = e.status?.type?.state ?? "pre";
      const status = mapState(state);
      const live = state !== "pre";
      const toGoal = (s?: string) =>
        live && s != null && s !== "" ? Number(s) : null;

      let clock: string | null = null;
      if (status === "live") {
        clock =
          e.status.type.name === "STATUS_HALFTIME"
            ? "Pauză"
            : e.status.displayClock || e.status.type.shortDetail || "Live";
      }

      fixtures.push({
        fixtureId: Number(e.id),
        homeName: home.team.displayName,
        awayName: away.team.displayName,
        homeGoals: toGoal(home.score),
        awayGoals: toGoal(away.score),
        status,
        kickoff: e.date ?? null,
        clock,
      });
    }
    return { fixtures };
  } catch (e) {
    return { fixtures: [], error: e instanceof Error ? e.message : String(e) };
  }
}
