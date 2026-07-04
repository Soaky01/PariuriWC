import { cache } from "react";
import type { KoPickRow, Match, Pick, Player } from "@/lib/types";
import {
  fetchKnockoutFixtures,
  ROUND_ORDER,
  ROUND_TITLE,
  type KnockoutFixture,
  type KnockoutRoundKey,
} from "@/lib/providers/espn-knockout";
import { superbetOdds } from "@/lib/data/superbet-odds";
import { teamSlug } from "@/lib/utils/teams";
import { supabaseEnabled } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

// Refresh on the read path: 60s keeps scores + the live state reasonably fresh,
// pairing with the client auto-refresh during live matches.
const KO_REVALIDATE = 60;

const ALL_PICKS: Pick[] = ["1", "X", "2"];

/**
 * Overlay hand-entered Superbet cote on a fixture when we have them: the shown
 * odds become Superbet's, and the AI's favorite is realigned to the shortest of
 * those cote so the board and the AI agree. Ties without Superbet odds keep the
 * live market odds (DraftKings via ESPN).
 */
function applySuperbet(f: KnockoutFixture): KnockoutFixture {
  if (!f.bothReal) return f;
  const sb = superbetOdds(teamSlug(f.home.label), teamSlug(f.away.label));
  if (!sb) return f;
  const favorite = ALL_PICKS.reduce((a, b) => (sb[b] < sb[a] ? b : a), "1" as Pick);
  return { ...f, odds: sb, favorite };
}

/** Knockout fixtures from ESPN, deduped per request. Empty array on any error
 *  (the UI then shows the "not available yet" state — never blank/broken). */
export const getKnockoutFixtures = cache(async (): Promise<KnockoutFixture[]> => {
  const fixtures = await fetchKnockoutFixtures({ revalidate: KO_REVALIDATE });
  return fixtures.map(applySuperbet);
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

/* ------------------------------------------------------------------ */
/* Per-round scoping — each knockout round is its own fresh race, so   */
/* the board/standings/timelines focus on a single round at a time.    */
/* ------------------------------------------------------------------ */

/** Only the pickable (both-real) fixtures of one round. */
export function roundFixtures(
  fixtures: KnockoutFixture[],
  key: KnockoutRoundKey
): KnockoutFixture[] {
  return fixtures.filter((f) => f.bothReal && f.roundKey === key);
}

/**
 * The round the family is currently betting on: the earliest round (in bracket
 * order) that still has a real fixture not yet finished. Once every real fixture
 * is finished, the latest round with real fixtures (so the just-played round's
 * results stay in focus). Null when no real fixtures exist yet.
 */
export function activeRoundKey(
  fixtures: KnockoutFixture[]
): KnockoutRoundKey | null {
  const real = fixtures.filter((f) => f.bothReal);
  if (real.length === 0) return null;
  for (const key of ROUND_ORDER) {
    const inRound = real.filter((f) => f.roundKey === key);
    if (inRound.length && inRound.some((f) => f.status !== "finished")) return key;
  }
  // All real fixtures finished — surface the latest round that has any.
  for (let i = ROUND_ORDER.length - 1; i >= 0; i--) {
    if (real.some((f) => f.roundKey === ROUND_ORDER[i])) return ROUND_ORDER[i];
  }
  return null;
}

/**
 * Adapt a knockout fixture to the group-stage `Match` shape, so features built
 * for group matches (e.g. the correct-score board) work on knockout ties too.
 * Score is the 90-minute regulation score — the site's betting convention.
 */
export function knockoutFixtureToMatch(f: KnockoutFixture): Match {
  return {
    id: f.id,
    kickoff_at: f.kickoff,
    home: f.home.label,
    away: f.away.label,
    group_label: null,
    stage: f.stage,
    home_goals: f.homeGoals90,
    away_goals: f.awayGoals90,
    status: f.status,
    outcome: f.outcome,
    result_source: null,
    provider_fixture_id: f.id,
    minute: f.minute,
  };
}

/** Rounds that have at least one real fixture, in bracket order — for the
 *  round switcher (so past rounds' races stay viewable). */
export function roundsWithFixtures(
  fixtures: KnockoutFixture[]
): { key: KnockoutRoundKey; title: string }[] {
  return ROUND_ORDER.filter((key) =>
    fixtures.some((f) => f.bothReal && f.roundKey === key)
  ).map((key) => ({ key, title: ROUND_TITLE[key] }));
}

export type {
  KnockoutFixture,
  KnockoutRoundKey,
} from "@/lib/providers/espn-knockout";
