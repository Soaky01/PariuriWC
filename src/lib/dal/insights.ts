import type { Match, Pick, PickRow, Player, StandingRow } from "@/lib/types";
import { consensus, finishedMatches, isFinished } from "./standings";
import { dayKey } from "@/lib/utils/format";

export function splitMatches(matches: Match[]) {
  const live = matches.filter((m) => m.status === "live");
  const finished = matches.filter(isFinished);
  const upcoming = matches.filter((m) => m.status === "scheduled");
  const now = Date.now();
  const next = [...upcoming].sort((a, b) =>
    (a.kickoff_at ?? "") < (b.kickoff_at ?? "") ? -1 : 1
  );
  const recentFinished = [...finished].sort((a, b) =>
    (a.kickoff_at ?? "") > (b.kickoff_at ?? "") ? -1 : 1
  );
  return { live, upcoming: next, finished: recentFinished, now };
}

/** How the humans stack up against the AI competitor. */
export function humanVsAi(standings: StandingRow[]) {
  const ai = standings.find((s) => s.player.is_ai);
  if (!ai) return null;
  const humans = standings.filter((s) => !s.player.is_ai);
  const above = humans.filter((h) => h.points > ai.points).length;
  const below = humans.filter((h) => h.points < ai.points).length;
  const tied = humans.filter((h) => h.points === ai.points).length;
  return { ai, above, below, tied, total: humans.length };
}

export interface BrainCall {
  match: Match;
  outcome: Pick;
  correctCount: number;
  totalPicks: number;
  callers: string[]; // player slugs who nailed it
}

/**
 * "Boldest calls": finished matches where only a few people called the
 * correct outcome — the contrarian geniuses.
 */
export function brainCalls(
  matches: Match[],
  picks: PickRow[],
  limit = 5
): BrainCall[] {
  const calls: BrainCall[] = [];
  for (const m of finishedMatches(matches)) {
    if (!m.outcome) continue;
    const { total } = consensus(picks, m.id);
    const callers = picks
      .filter((p) => p.match_id === m.id && p.pick === m.outcome)
      .map((p) => p.player_slug);
    if (callers.length === 0) continue;
    calls.push({
      match: m,
      outcome: m.outcome,
      correctCount: callers.length,
      totalPicks: total,
      callers,
    });
  }
  return calls
    .sort((a, b) => a.correctCount - b.correctCount || b.totalPicks - a.totalPicks)
    .slice(0, limit);
}

export interface TimelineEntry {
  match: Match;
  pick: Pick | null;
  correct: boolean | null; // null if not finished
}

/** A player's chronological pick history. */
export function playerTimeline(
  slug: string,
  matches: Match[],
  picks: PickRow[]
): TimelineEntry[] {
  const own = new Map<number, Pick | null>();
  for (const p of picks) if (p.player_slug === slug) own.set(p.match_id, p.pick);

  return [...matches]
    .sort((a, b) => ((a.kickoff_at ?? "") < (b.kickoff_at ?? "") ? -1 : 1))
    .map((m) => {
      const pick = own.get(m.id) ?? null;
      const correct = isFinished(m) ? pick !== null && pick === m.outcome : null;
      return { match: m, pick, correct };
    });
}

/** Per-player count of correct minority calls (went against the crowd, won). */
export function contrarianScore(
  slug: string,
  matches: Match[],
  picks: PickRow[]
): number {
  let n = 0;
  for (const m of finishedMatches(matches)) {
    if (!m.outcome) continue;
    const { counts, total } = consensus(picks, m.id);
    const own = picks.find((p) => p.match_id === m.id && p.player_slug === slug);
    if (!own?.pick || own.pick !== m.outcome) continue;
    // minority = the winning outcome was the least-picked among non-zero options
    if (total > 0 && counts[m.outcome] / total <= 0.34) n++;
  }
  return n;
}

export function playerBySlug(players: Player[], slug: string): Player | undefined {
  return players.find((p) => p.slug === slug);
}

export interface DailyRecap {
  kickoff: string | null;
  matchCount: number;
  topCorrect: number;
  winners: Player[];
}

/** Summary of the most recent finished match-day. */
export function dailyRecap(
  players: Player[],
  matches: Match[],
  picks: PickRow[]
): DailyRecap | null {
  const finished = finishedMatches(matches);
  if (!finished.length) return null;
  const lastDay = dayKey(finished[finished.length - 1].kickoff_at);
  const dayMatches = finished.filter((m) => dayKey(m.kickoff_at) === lastDay);

  const scored = players.map((p) => {
    let correct = 0;
    for (const m of dayMatches) {
      const pick = picks.find((x) => x.match_id === m.id && x.player_slug === p.slug)?.pick;
      if (pick && pick === m.outcome) correct++;
    }
    return { player: p, correct };
  });
  const topCorrect = Math.max(...scored.map((s) => s.correct));
  return {
    kickoff: dayMatches[0]?.kickoff_at ?? null,
    matchCount: dayMatches.length,
    topCorrect,
    winners: topCorrect > 0 ? scored.filter((s) => s.correct === topCorrect).map((s) => s.player) : [],
  };
}

export interface Award {
  key: string;
  emoji: string;
  title: string;
  player: Player | null;
  detail: string;
}

/** Fun superlatives for the awards page. */
export function awards(
  players: Player[],
  matches: Match[],
  picks: PickRow[],
  standings: StandingRow[]
): Award[] {
  const played = standings.filter((s) => s.played > 0);
  const list: Award[] = [];

  const leader = standings.find((s) => s.tier === "lion");
  if (leader)
    list.push({
      key: "lider",
      emoji: "🦁",
      title: "Liderul",
      player: leader.player,
      detail: `${leader.points} puncte`,
    });

  const sniper = [...played].sort((a, b) => b.accuracy - a.accuracy)[0];
  if (sniper)
    list.push({
      key: "precizie",
      emoji: "🎯",
      title: "Cel mai precis",
      player: sniper.player,
      detail: `${Math.round(sniper.accuracy * 100)}% acuratețe`,
    });

  const streaker = [...standings].sort((a, b) => b.bestStreak - a.bestStreak)[0];
  if (streaker && streaker.bestStreak > 0)
    list.push({
      key: "serie",
      emoji: "🔥",
      title: "Cea mai lungă serie",
      player: streaker.player,
      detail: `${streaker.bestStreak} la rând`,
    });

  const contrarians = players
    .map((p) => ({ player: p, n: contrarianScore(p.slug, matches, picks) }))
    .sort((a, b) => b.n - a.n)[0];
  if (contrarians && contrarians.n > 0)
    list.push({
      key: "contrarian",
      emoji: "🧠",
      title: "Cel mai contrarian",
      player: contrarians.player,
      detail: `${contrarians.n} ponturi pe contrasens`,
    });

  const ai = standings.find((s) => s.player.is_ai);
  if (ai) {
    const slayer = standings
      .filter((s) => !s.player.is_ai)
      .map((s) => ({ s, lead: s.points - ai.points }))
      .sort((a, b) => b.lead - a.lead)[0];
    if (slayer && slayer.lead > 0)
      list.push({
        key: "vs-ai",
        emoji: "🤖",
        title: "Cel mai tare peste AI",
        player: slayer.s.player,
        detail: `+${slayer.lead} față de robot`,
      });
  }

  const penguin = [...standings].reverse().find((s) => s.tier === "penguin");
  if (penguin)
    list.push({
      key: "penguin",
      emoji: "🐧",
      title: "Lanterna roșie",
      player: penguin.player,
      detail: `${penguin.points} puncte`,
    });

  return list;
}
