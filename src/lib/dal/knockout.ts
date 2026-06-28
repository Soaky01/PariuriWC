import { cache } from "react";
import type { KoPickRow, Pick, Player } from "@/lib/types";
import {
  fetchKnockoutFixtures,
  type KnockoutFixture,
} from "@/lib/providers/espn-knockout";
import { supabaseEnabled } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

// Refresh on the read path: 60s keeps scores + the live state reasonably fresh,
// pairing with the client auto-refresh during live matches.
const KO_REVALIDATE = 60;

/** Knockout fixtures from ESPN, deduped per request. Empty array on any error
 *  (the UI then shows the "not available yet" state — never blank/broken). */
export const getKnockoutFixtures = cache(async (): Promise<KnockoutFixture[]> => {
  return fetchKnockoutFixtures({ revalidate: KO_REVALIDATE });
});

/**
 * Everyone's self-entered knockout picks, read from Supabase (server-side,
 * public read). Empty when Supabase isn't configured — the device-only
 * localStorage picks live in the client and can't be read here.
 */
export const getKoPicks = cache(async (): Promise<KoPickRow[]> => {
  if (!supabaseEnabled) return [];
  try {
    const sb = await createClient();
    const { data } = await sb.from("ko_picks").select("match_id, player_slug, pick");
    return (data as KoPickRow[] | null) ?? [];
  } catch {
    return [];
  }
});

/** The AI player's pick for a fixture: the bookmaker favorite at 90', falling
 *  back to the home side when odds are missing (so the AI always has a pick). */
export function aiKoPick(fixture: KnockoutFixture): Pick {
  return fixture.favorite ?? "1";
}

/** Human picks plus the AI's computed favorite per real fixture. */
export function withAiKoPicks(
  fixtures: KnockoutFixture[],
  koPicks: KoPickRow[]
): KoPickRow[] {
  const ai = fixtures
    .filter((f) => f.bothReal)
    .map((f) => ({ match_id: f.id, player_slug: "ai", pick: aiKoPick(f) }));
  return [...koPicks, ...ai];
}

export interface KoTimelineRow {
  fixture: KnockoutFixture;
  pick: Pick | null;
  correct: boolean | null; // null = not finished, or no pick made
}

/** One player's knockout picks across the real fixtures, chronological. */
export function koTimeline(
  player: Player,
  fixtures: KnockoutFixture[],
  koPicks: KoPickRow[]
): KoTimelineRow[] {
  const own = new Map<number, Pick>();
  for (const p of koPicks) if (p.player_slug === player.slug) own.set(p.match_id, p.pick);

  return fixtures
    .filter((f) => f.bothReal)
    .sort((a, b) => ((a.kickoff ?? "") < (b.kickoff ?? "") ? -1 : 1))
    .map((f) => {
      const pick = player.is_ai ? aiKoPick(f) : own.get(f.id) ?? null;
      const correct =
        f.status === "finished" && f.outcome !== null && pick !== null
          ? pick === f.outcome
          : null;
      return { fixture: f, pick, correct };
    });
}

/** The knockout phase is "live" (the site's main focus) once at least one
 *  fixture has both real teams known — i.e. the bracket has started filling in. */
export function knockoutStarted(fixtures: KnockoutFixture[]): boolean {
  return fixtures.some((f) => f.bothReal);
}

export type { KnockoutFixture } from "@/lib/providers/espn-knockout";
