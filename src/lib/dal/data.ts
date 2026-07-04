import { cache } from "react";
import seedJson from "@/data/seed.json";
import type { ChampionPick, Match, Player, PickRow, SeedData } from "@/lib/types";
import { supabaseEnabled } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import { autoScoresEnabled, fetchFixtures } from "@/lib/providers/scores";
import { overlayResults } from "@/lib/providers/overlay";

const SEED = seedJson as unknown as SeedData;

// How long (seconds) to cache live fixtures on the read path. ESPN is free with
// no quota, so we refresh often — 45s keeps scores + the match minute fresh,
// pairing with the client auto-refresh during live matches.
const SCORES_REVALIDATE = 45;

/**
 * Data strategy: everything renders from the committed seed by default.
 * When Supabase is configured AND populated, we read live data from it
 * (so the sync cron / admin edits / knockout rounds show up). If Supabase
 * is empty or errors, we always fall back to the seed — the site is never
 * blank.
 */

export const getPlayers = cache(async (): Promise<Player[]> => {
  const seedPlayers = [...SEED.players].sort((a, b) => a.sort_order - b.sort_order);
  if (!supabaseEnabled) return seedPlayers;
  try {
    const sb = await createClient();
    const { data } = await sb.from("players").select("*").order("sort_order");
    return data && data.length ? (data as Player[]) : seedPlayers;
  } catch {
    return seedPlayers;
  }
});

export const getMatches = cache(async (): Promise<Match[]> => {
  // 1) Supabase is the source of truth when configured & populated (cron/admin).
  if (supabaseEnabled) {
    try {
      const sb = await createClient();
      const { data } = await sb.from("matches").select("*");
      if (data && data.length) return sortMatches(data as Match[]);
    } catch {
      // fall through to seed/API
    }
  }

  // 2) No database — overlay live results (ESPN, free) onto the seed.
  //    Falls back silently to the seed on any error.
  if (autoScoresEnabled()) {
    const { fixtures } = await fetchFixtures({ revalidate: SCORES_REVALIDATE });
    if (fixtures.length) return sortMatches(overlayResults(SEED.matches, fixtures));
  }

  // 3) Plain seed.
  return sortMatches(SEED.matches);
});

export const getPicks = cache(async (): Promise<PickRow[]> => {
  if (!supabaseEnabled) return SEED.picks;
  try {
    const sb = await createClient();
    const { data } = await sb
      .from("picks")
      .select("match_id, player_slug, pick");
    let base: PickRow[] = data && data.length ? (data as PickRow[]) : SEED.picks;

    // Merge knockout predictions entered live through the app (ko_picks) on top.
    const { data: ko } = await sb
      .from("ko_picks")
      .select("match_id, player_slug, pick");
    if (ko && ko.length) {
      const key = (m: number, s: string) => `${m}|${s}`;
      const merged = new Map(base.map((p) => [key(p.match_id, p.player_slug), p]));
      for (const k of ko as PickRow[]) merged.set(key(k.match_id, k.player_slug), k);
      base = [...merged.values()];
    }
    return base;
  } catch {
    return SEED.picks;
  }
});

function sortMatches(matches: Match[]): Match[] {
  return [...matches].sort((a, b) => {
    const ka = a.kickoff_at ?? "";
    const kb = b.kickoff_at ?? "";
    if (ka !== kb) return ka < kb ? -1 : 1;
    return a.id - b.id;
  });
}

/** World Cup winner bets (frozen from the Excel). */
export const getChampions = cache(async (): Promise<ChampionPick[]> => {
  return SEED.champions ?? [];
});

/** Read-only access to the raw seed (used by the seed script & tests). */
export const seed = SEED;
