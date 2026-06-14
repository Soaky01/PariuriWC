import type { MatchStatus } from "@/lib/types";
import type { ProviderFixture } from "./types";

const BASE = "https://v3.football.api-sports.io";
const WC_LEAGUE_ID = 1; // FIFA World Cup
const SEASON = 2026;

// API-Football fixture status short codes -> our status.
const FINISHED = new Set(["FT", "AET", "PEN", "WO", "AWD"]);
const LIVE = new Set(["1H", "2H", "HT", "ET", "BT", "P", "LIVE", "INT", "SUSP"]);

function mapStatus(short: string): MatchStatus {
  if (FINISHED.has(short)) return "finished";
  if (LIVE.has(short)) return "live";
  return "scheduled";
}

interface ApiFixture {
  fixture: { id: number; date: string; status: { short: string } };
  teams: { home: { name: string }; away: { name: string } };
  goals: { home: number | null; away: number | null };
}

export function apiConfigured(): boolean {
  return Boolean(process.env.API_FOOTBALL_KEY);
}

export interface FetchResult {
  fixtures: ProviderFixture[];
  error?: string;
}

/**
 * Fetch WC 2026 fixtures. `revalidate` (seconds) enables Next's data cache for
 * the read path; omit it (cron) for a fresh pull. Errors are returned, not
 * thrown, so callers can fall back to the seed.
 */
export async function fetchWorldCupFixtures(opts?: {
  revalidate?: number;
}): Promise<FetchResult> {
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) return { fixtures: [], error: "no-key" };

  const url = `${BASE}/fixtures?league=${WC_LEAGUE_ID}&season=${SEASON}`;
  try {
    const res = await fetch(url, {
      headers: { "x-apisports-key": key },
      ...(opts?.revalidate
        ? { next: { revalidate: opts.revalidate } }
        : { cache: "no-store" as const }),
    });
    if (!res.ok) return { fixtures: [], error: `http ${res.status}` };
    const json = (await res.json()) as {
      response?: ApiFixture[];
      errors?: unknown;
    };

    // API-Football returns errors as an array (ok) or an object (e.g. plan limit).
    const errs = json.errors;
    const hasError = Array.isArray(errs) ? errs.length > 0 : errs && Object.keys(errs).length > 0;
    if (hasError) return { fixtures: [], error: JSON.stringify(errs) };

    const fixtures = (json.response ?? []).map<ProviderFixture>((f) => ({
      fixtureId: f.fixture.id,
      homeName: f.teams.home.name,
      awayName: f.teams.away.name,
      homeGoals: f.goals.home,
      awayGoals: f.goals.away,
      status: mapStatus(f.fixture.status.short),
      kickoff: f.fixture.date ?? null,
    }));
    return { fixtures };
  } catch (e) {
    return { fixtures: [], error: e instanceof Error ? e.message : String(e) };
  }
}
