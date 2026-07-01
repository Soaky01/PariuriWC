import type {
  KoPickRow,
  Match,
  Pick,
  PickRow,
  Player,
  StandingRow,
  Tier,
} from "@/lib/types";
import type { KnockoutFixture } from "@/lib/providers/espn-knockout";

export function isFinished(m: Match): m is Match & { outcome: Pick } {
  return m.status === "finished" && m.outcome !== null;
}

/** Chronologically sorted finished matches (for streaks & timelines). */
export function finishedMatches(matches: Match[]): Match[] {
  return matches
    .filter(isFinished)
    .sort((a, b) => (a.kickoff_at ?? "") < (b.kickoff_at ?? "") ? -1 : 1);
}

/** Map of player slug -> (match id -> pick). */
export function picksByPlayer(picks: PickRow[]): Map<string, Map<number, Pick | null>> {
  const map = new Map<string, Map<number, Pick | null>>();
  for (const p of picks) {
    if (!map.has(p.player_slug)) map.set(p.player_slug, new Map());
    map.get(p.player_slug)!.set(p.match_id, p.pick);
  }
  return map;
}

/** All picks for a single match, slug -> pick. */
export function picksForMatch(picks: PickRow[], matchId: number): Map<string, Pick | null> {
  const m = new Map<string, Pick | null>();
  for (const p of picks) if (p.match_id === matchId) m.set(p.player_slug, p.pick);
  return m;
}

/** 1 / X / 2 consensus among players for a match (only non-null picks). */
export function consensus(picks: PickRow[], matchId: number) {
  const counts: Record<Pick, number> = { "1": 0, X: 0, "2": 0 };
  let total = 0;
  for (const p of picks) {
    if (p.match_id === matchId && p.pick) {
      counts[p.pick]++;
      total++;
    }
  }
  return { counts, total };
}

/**
 * The full leaderboard. Scoring mirrors the family's Excel exactly:
 * 1 point when a player's 1/X/2 pick equals the match outcome.
 * Tiers mirror the Excel formula — top score = 🦁 lion, bottom = 🐧 penguin,
 * everyone between = 🐔 chicken. (When the field is level, nobody is singled
 * out: all chickens.)
 */
export function computeStandings(
  players: Player[],
  matches: Match[],
  picks: PickRow[]
): StandingRow[] {
  const finished = finishedMatches(matches);
  const finishedCount = finished.length;
  const byPlayer = picksByPlayer(picks);

  const base = players.map((player) => {
    const own = byPlayer.get(player.slug) ?? new Map();
    let points = 0;
    let played = 0;
    let streak = 0;
    let bestStreak = 0;
    let running = 0;

    for (const m of finished) {
      const pick = own.get(m.id) ?? null;
      if (pick !== null) played++;
      const correct = pick !== null && pick === m.outcome;
      if (correct) {
        points++;
        running++;
        bestStreak = Math.max(bestStreak, running);
      } else {
        running = 0;
      }
      streak = running; // trailing streak after the latest finished match
    }

    return {
      player,
      points,
      played,
      totalPicks: finishedCount,
      accuracy: played > 0 ? points / played : 0,
      streak,
      bestStreak,
      tier: "chicken" as Tier,
      rank: 0,
    } satisfies StandingRow;
  });

  return rankAndTier(base);
}

/**
 * Sort rows (points desc, accuracy desc, name), assign standard competition
 * ranks (ties share a rank: 1,2,2,4) and 🦁/🐔/🐧 tiers. Mutates and returns
 * the rows. Shared by the group and knockout leaderboards.
 */
export function rankAndTier(rows: StandingRow[]): StandingRow[] {
  rows.sort(
    (a, b) =>
      b.points - a.points ||
      b.accuracy - a.accuracy ||
      a.player.name.localeCompare(b.player.name, "ro")
  );

  rows.forEach((row, i) => {
    if (i > 0 && row.points === rows[i - 1].points && row.accuracy === rows[i - 1].accuracy) {
      row.rank = rows[i - 1].rank;
    } else {
      row.rank = i + 1;
    }
  });

  if (rows.length) {
    const max = Math.max(...rows.map((r) => r.points));
    const min = Math.min(...rows.map((r) => r.points));
    if (max !== min) {
      for (const r of rows) {
        r.tier = r.points === max ? "lion" : r.points === min ? "penguin" : "chicken";
      }
    }
  }

  return rows;
}

/**
 * Rank movement caused by the most recent finished match: compares current
 * ranks to the ranks computed as if that last match hadn't happened.
 * Positive delta = climbed. Returns a slug -> delta map.
 */
export function standingsMovement(
  players: Player[],
  matches: Match[],
  picks: PickRow[]
): Map<string, number> {
  const finished = finishedMatches(matches);
  const result = new Map<string, number>();
  if (finished.length === 0) return result;

  const lastId = finished[finished.length - 1].id;
  const before = matches.filter((m) => m.id !== lastId);
  const prevRank = new Map(
    computeStandings(players, before, picks).map((r) => [r.player.slug, r.rank])
  );
  for (const r of computeStandings(players, matches, picks)) {
    const prev = prevRank.get(r.player.slug) ?? r.rank;
    result.set(r.player.slug, prev - r.rank);
  }
  return result;
}

/* ------------------------------------------------------------------ */
/* Knockout leaderboard — a fresh, separate race over the 1X2 picks    */
/* the family self-enters for the elimination rounds. Flat 1 pt each.   */
/* ------------------------------------------------------------------ */

/** Finished knockout fixtures (with a 90' outcome), in chronological order. */
export function finishedKoFixtures(fixtures: KnockoutFixture[]): KnockoutFixture[] {
  return fixtures
    .filter((f) => f.status === "finished" && f.outcome !== null)
    .sort((a, b) => ((a.kickoff ?? "") < (b.kickoff ?? "") ? -1 : 1));
}

/**
 * The knockout leaderboard. Same scoring as the group game — 1 point per
 * correct 1/X/2 at 90 minutes — but computed over the knockout fixtures and
 * the self-entered `koPicks` (which already include the AI player's picks).
 */
export function computeKnockoutStandings(
  players: Player[],
  fixtures: KnockoutFixture[],
  koPicks: KoPickRow[]
): StandingRow[] {
  const finished = finishedKoFixtures(fixtures);
  const finishedCount = finished.length;

  const byPlayer = new Map<string, Map<number, Pick>>();
  for (const p of koPicks) {
    if (!byPlayer.has(p.player_slug)) byPlayer.set(p.player_slug, new Map());
    byPlayer.get(p.player_slug)!.set(p.match_id, p.pick);
  }

  const base = players.map((player) => {
    const own = byPlayer.get(player.slug) ?? new Map<number, Pick>();
    let points = 0;
    let played = 0;
    let running = 0;
    let bestStreak = 0;
    let streak = 0;

    for (const f of finished) {
      const pick = own.get(f.id) ?? null;
      if (pick !== null) played++;
      const correct = pick !== null && pick === f.outcome;
      if (correct) {
        points++;
        running++;
        bestStreak = Math.max(bestStreak, running);
      } else {
        running = 0;
      }
      streak = running;
    }

    return {
      player,
      points,
      played,
      totalPicks: finishedCount,
      accuracy: played > 0 ? points / played : 0,
      streak,
      bestStreak,
      tier: "chicken" as Tier,
      rank: 0,
    } satisfies StandingRow;
  });

  return rankAndTier(base);
}

/** Provisional 1/X/2 from a live knockout fixture's current running score. */
export function liveKoOutcome(f: KnockoutFixture): Pick | null {
  if (f.homeScore == null || f.awayScore == null) return null;
  return f.homeScore > f.awayScore ? "1" : f.homeScore < f.awayScore ? "2" : "X";
}

/**
 * Knockout standings as if every live fixture ended at its current score — the
 * "if it ends now" projection. Live fixtures are treated as finished with their
 * provisional outcome. Rows carry `liveBonus` (provisional points now counted)
 * and `delta` (rank movement vs the official, finished-only standings).
 */
export function projectedKnockoutStandings(
  players: Player[],
  fixtures: KnockoutFixture[],
  koPicks: KoPickRow[]
): StandingRow[] {
  const projected = fixtures.map((f) => {
    if (f.status === "live") {
      const o = liveKoOutcome(f);
      if (o) return { ...f, status: "finished" as const, outcome: o };
    }
    return f;
  });
  const base = computeKnockoutStandings(players, fixtures, koPicks);
  const officialPoints = new Map(base.map((r) => [r.player.slug, r.points]));
  const officialRank = new Map(base.map((r) => [r.player.slug, r.rank]));
  const rows = computeKnockoutStandings(players, projected, koPicks);
  for (const r of rows) {
    r.liveBonus = r.points - (officialPoints.get(r.player.slug) ?? r.points);
    r.delta = (officialRank.get(r.player.slug) ?? r.rank) - r.rank;
  }
  return rows;
}

export const TIER_META: Record<Tier, { emoji: string; label: string; color: string }> = {
  lion: { emoji: "🦁", label: "Lider", color: "var(--amber)" },
  chicken: { emoji: "🐔", label: "În pluton", color: "var(--ink-dim)" },
  penguin: { emoji: "🐧", label: "Râma", color: "var(--penguin)" },
};
