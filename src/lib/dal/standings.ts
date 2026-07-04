import type {
  Match,
  Pick,
  PickRow,
  Player,
  Stage,
  StandingRow,
  Tier,
} from "@/lib/types";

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

  // ranking: points desc, then accuracy desc, then name
  base.sort(
    (a, b) =>
      b.points - a.points ||
      b.accuracy - a.accuracy ||
      a.player.name.localeCompare(b.player.name, "ro")
  );

  // standard competition ranking (ties share a rank: 1,2,2,4)
  base.forEach((row, i) => {
    if (i > 0 && row.points === base[i - 1].points && row.accuracy === base[i - 1].accuracy) {
      row.rank = base[i - 1].rank;
    } else {
      row.rank = i + 1;
    }
  });

  // tiers
  const max = Math.max(...base.map((r) => r.points));
  const min = Math.min(...base.map((r) => r.points));
  if (max !== min) {
    for (const r of base) {
      r.tier = r.points === max ? "lion" : r.points === min ? "penguin" : "chicken";
    }
  }

  return base;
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

const STAGE_ORDER: Stage[] = ["group", "r32", "r16", "qf", "sf", "third", "final"];

export const STAGE_LABEL: Record<Stage, string> = {
  group: "Grupe",
  r32: "16-imi",
  r16: "Optimi",
  qf: "Sferturi",
  sf: "Semi",
  third: "Loc 3",
  final: "Finală",
};

/** Points each player earned per stage (finished matches only), slug -> stage -> pts. */
export function stagePoints(
  players: Player[],
  matches: Match[],
  picks: PickRow[]
): Map<string, Record<string, number>> {
  const finished = finishedMatches(matches);
  const byPlayer = picksByPlayer(picks);
  const out = new Map<string, Record<string, number>>();
  for (const player of players) {
    const own = byPlayer.get(player.slug) ?? new Map();
    const per: Record<string, number> = {};
    for (const m of finished) {
      const pick = own.get(m.id) ?? null;
      if (pick !== null && pick === m.outcome) per[m.stage] = (per[m.stage] ?? 0) + 1;
    }
    out.set(player.slug, per);
  }
  return out;
}

/** Ordered stages that have at least one finished match. */
export function finishedStages(matches: Match[]): Stage[] {
  const present = new Set(finishedMatches(matches).map((m) => m.stage));
  return STAGE_ORDER.filter((s) => present.has(s));
}

/** Ordered stages that have at least one match (any status) — for phase tabs. */
export function stagesPresent(matches: Match[]): Stage[] {
  const present = new Set(matches.map((m) => m.stage));
  return STAGE_ORDER.filter((s) => present.has(s));
}

export const TIER_META: Record<Tier, { emoji: string; label: string; color: string }> = {
  lion: { emoji: "🦁", label: "Lider", color: "var(--amber)" },
  chicken: { emoji: "🐔", label: "În pluton", color: "var(--ink-dim)" },
  penguin: { emoji: "🐧", label: "Râma", color: "var(--penguin)" },
};
