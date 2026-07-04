import { resolveRoTeam } from "./team-map";
import type { MatchStatus, Pick, Stage } from "@/lib/types";

/**
 * Knockout bracket from ESPN's public scoreboard. The same endpoint that feeds
 * live group scores also carries the full 2026 knockout schedule, tagged by
 * `season.slug` (round-of-32 … final). Participants are either real teams (once
 * known) or slot placeholders ("Group A Winner", "Round of 32 1 Winner"), which
 * we translate to Romanian.
 */

const ESPN_URL =
  "https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/scoreboard" +
  "?dates=20260611-20260719&limit=500";

export type KnockoutRoundKey =
  | "round-of-32"
  | "round-of-16"
  | "quarterfinals"
  | "semifinals"
  | "3rd-place-match"
  | "final";

export const ROUND_ORDER: KnockoutRoundKey[] = [
  "round-of-32",
  "round-of-16",
  "quarterfinals",
  "semifinals",
  "3rd-place-match",
  "final",
];

export const ROUND_TITLE: Record<KnockoutRoundKey, string> = {
  "round-of-32": "Șaisprezecimi",
  "round-of-16": "Optimi",
  quarterfinals: "Sferturi",
  semifinals: "Semifinale",
  "3rd-place-match": "Finala mică",
  final: "Finala",
};

export interface KnockoutTeam {
  /** Romanian team name, or a translated slot placeholder. */
  label: string;
  /** True when a real qualified team (render a flag + link). */
  isReal: boolean;
  winner: boolean;
  score: number | null;
}

export interface KnockoutMatch {
  id: number;
  kickoff: string | null;
  venue: string | null;
  status: MatchStatus;
  /** Live clock label, e.g. "63'", "Pauză" — only while in progress. */
  minute: string | null;
  home: KnockoutTeam;
  away: KnockoutTeam;
}

export interface KnockoutRound {
  key: KnockoutRoundKey;
  title: string;
  matches: KnockoutMatch[];
}

const SLOT_RE = /Group|Winner|Loser|Place|Round of|Quarterfinal|Semifinal|Third/i;
function isSlot(name: string): boolean {
  return SLOT_RE.test(name);
}

/** Translate an ESPN slot placeholder into a short Romanian label. */
function roSlot(name: string): string {
  let m: RegExpMatchArray | null;
  if ((m = name.match(/^Group ([A-L]) Winner$/i)))
    return `Câștigătoare Grupa ${m[1].toUpperCase()}`;
  if ((m = name.match(/^Group ([A-L]) 2nd Place$/i)))
    return `Locul 2 · Grupa ${m[1].toUpperCase()}`;
  if ((m = name.match(/^Third Place Group ([A-L/]+)$/i)))
    return `Locul 3 (${m[1].toUpperCase()})`;
  if ((m = name.match(/^Round of 32 (\d+) Winner$/i)))
    return `Înv. șaisprezecime #${m[1]}`;
  if ((m = name.match(/^Round of 16 (\d+) Winner$/i)))
    return `Înv. optime #${m[1]}`;
  if ((m = name.match(/^Quarterfinal (\d+) Winner$/i)))
    return `Înv. sfert #${m[1]}`;
  if ((m = name.match(/^Semifinal (\d+) Winner$/i)))
    return `Înv. semifinala ${m[1]}`;
  if ((m = name.match(/^Semifinal (\d+) Loser$/i)))
    return `Pierz. semifinala ${m[1]}`;
  return name;
}

function mapState(state: string): MatchStatus {
  if (state === "in") return "live";
  if (state === "post") return "finished";
  return "scheduled";
}

/** Live clock label for an in-progress match ("63'", "Pauză"), else null. */
function liveClock(status?: EspnEvent["status"]): string | null {
  if (status?.type?.name === "STATUS_HALFTIME") return "Pauză";
  return status?.displayClock || status?.type?.shortDetail || "Live";
}

/** ESPN round slug -> our internal Stage code. */
const STAGE_BY_KEY: Record<KnockoutRoundKey, Stage> = {
  "round-of-32": "r32",
  "round-of-16": "r16",
  quarterfinals: "qf",
  semifinals: "sf",
  "3rd-place-match": "third",
  final: "final",
};

interface EspnCompetitor {
  homeAway: "home" | "away";
  score?: string;
  winner?: boolean;
  team: { displayName: string };
}
interface EspnEvent {
  id: string;
  date?: string;
  season?: { slug?: string };
  venue?: { displayName?: string };
  status?: {
    displayClock?: string;
    type?: { state?: string; name?: string; shortDetail?: string };
  };
  competitions?: {
    venue?: { fullName?: string };
    competitors: EspnCompetitor[];
  }[];
}

export async function fetchKnockout(opts?: {
  revalidate?: number;
}): Promise<KnockoutRound[]> {
  try {
    const res = await fetch(ESPN_URL, {
      ...(opts?.revalidate
        ? { next: { revalidate: opts.revalidate } }
        : { cache: "no-store" as const }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { events?: EspnEvent[] };

    const buckets: Partial<Record<KnockoutRoundKey, KnockoutMatch[]>> = {};

    for (const e of json.events ?? []) {
      const slug = e.season?.slug as KnockoutRoundKey | undefined;
      if (!slug || !ROUND_ORDER.includes(slug)) continue;
      const comp = e.competitions?.[0];
      if (!comp) continue;
      const home = comp.competitors.find((c) => c.homeAway === "home");
      const away = comp.competitors.find((c) => c.homeAway === "away");
      if (!home || !away) continue;

      const status = mapState(e.status?.type?.state ?? "pre");
      const played = status !== "scheduled";
      const mkTeam = (c: EspnCompetitor): KnockoutTeam => {
        const dn = c.team.displayName;
        const real = !isSlot(dn);
        return {
          label: real ? resolveRoTeam(dn) : roSlot(dn),
          isReal: real,
          winner: Boolean(c.winner),
          score: played && c.score != null && c.score !== "" ? Number(c.score) : null,
        };
      };

      (buckets[slug] ??= []).push({
        id: Number(e.id),
        kickoff: e.date ?? null,
        venue: e.venue?.displayName ?? comp.venue?.fullName ?? null,
        status,
        minute: status === "live" ? liveClock(e.status) : null,
        home: mkTeam(home),
        away: mkTeam(away),
      });
    }

    return ROUND_ORDER.filter((k) => buckets[k]?.length).map((k) => ({
      key: k,
      title: ROUND_TITLE[k],
      matches: buckets[k]!.sort((a, b) =>
        (a.kickoff ?? "") < (b.kickoff ?? "") ? -1 : 1
      ),
    }));
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* Pick-game fixtures: the same ESPN events shaped for the 1X2 game    */
/* (90-minute outcome, bookmaker favorite for the AI player).          */
/* ------------------------------------------------------------------ */

export interface KnockoutSide {
  /** Romanian team name, or a translated slot placeholder. */
  label: string;
  /** True once a real qualified team is known (otherwise a placeholder slot). */
  isReal: boolean;
}

export interface KnockoutFixture {
  id: number; // ESPN event id — stable key for picks
  stage: Stage;
  roundKey: KnockoutRoundKey;
  roundTitle: string;
  kickoff: string | null;
  venue: string | null;
  status: MatchStatus;
  home: KnockoutSide;
  away: KnockoutSide;
  /** Both participants are real teams → the match is pickable. */
  bothReal: boolean;
  /** Goals at 90 minutes (regulation), once finished. */
  homeGoals90: number | null;
  awayGoals90: number | null;
  /** Current running score as reported by ESPN, while live or finished
   *  (incl. extra-time goals). Used to show the live scoreline. */
  homeScore: number | null;
  awayScore: number | null;
  /** Live clock label, e.g. "63'", "Pauză" — only while in progress. */
  minute: string | null;
  /** 1/X/2 at 90 minutes, once finished. */
  outcome: Pick | null;
  /** Bookmaker favorite at 90' (1/X/2), used for the AI player's pick. */
  favorite: Pick | null;
  /** Decimal (European) odds per 1/X/2 — the "cote", from the market moneyline
   *  (DraftKings via ESPN). Null when the fixture has no odds yet. */
  odds: Record<Pick, number> | null;
}

interface EspnScoringDetail {
  scoringPlay?: boolean;
  shootout?: boolean;
  scoreValue?: number;
  team?: { id?: string };
  clock?: { value?: number; displayValue?: string };
}
interface EspnOddsSide {
  close?: { odds?: string };
  open?: { odds?: string };
}
interface EspnOdds {
  moneyline?: { home?: EspnOddsSide; away?: EspnOddsSide; draw?: EspnOddsSide };
}
interface EspnFixtureCompetitor extends EspnCompetitor {
  team: { id?: string; displayName: string };
}
interface EspnFixtureEvent extends EspnEvent {
  competitions?: {
    venue?: { fullName?: string };
    competitors: EspnFixtureCompetitor[];
    details?: EspnScoringDetail[];
    odds?: EspnOdds[];
  }[];
}

/** A scoring play counts toward the 90-minute score when it happened in
 *  regulation (incl. 2nd-half stoppage "90'+x") and isn't a shootout kick.
 *  Extra-time goals (shown as 91'..120') are excluded — the bet is on 90'. */
function inRegulation(clock?: { value?: number; displayValue?: string }): boolean {
  const dv = clock?.displayValue ?? "";
  if (dv.startsWith("90'+")) return true; // second-half stoppage
  const v = clock?.value;
  if (typeof v === "number") return v <= 5400; // 90 * 60 seconds
  const m = parseInt(dv, 10);
  return Number.isFinite(m) ? m <= 90 : true;
}

/** American odds (e.g. "+475", "-145") -> implied probability (0..1). */
function impliedProb(odds?: string): number {
  if (!odds) return 0;
  const n = parseInt(odds, 10);
  if (!Number.isFinite(n) || n === 0) return 0;
  return n < 0 ? -n / (-n + 100) : 100 / (n + 100);
}

/** American odds ("+450", "-140") -> decimal ("cote"), or null. */
function americanToDecimal(odds?: string): number | null {
  if (!odds) return null;
  const n = parseInt(odds, 10);
  if (!Number.isFinite(n) || n === 0) return null;
  return n > 0 ? 1 + n / 100 : 1 + 100 / -n;
}

/** Decimal 1/X/2 odds from the moneyline (close, falling back to open). Null
 *  unless all three are present. */
function decimalOddsFrom(odds?: EspnOdds): Record<Pick, number> | null {
  const ml = odds?.moneyline;
  if (!ml) return null;
  const h = americanToDecimal(ml.home?.close?.odds ?? ml.home?.open?.odds);
  const d = americanToDecimal(ml.draw?.close?.odds ?? ml.draw?.open?.odds);
  const a = americanToDecimal(ml.away?.close?.odds ?? ml.away?.open?.odds);
  if (h == null || d == null || a == null) return null;
  return { "1": h, X: d, "2": a };
}

/** The favored 1/X/2 outcome from the moneyline, or null if no odds. */
function favoriteFromOdds(odds?: EspnOdds): Pick | null {
  const ml = odds?.moneyline;
  if (!ml) return null;
  const probs: { pick: Pick; p: number }[] = [
    { pick: "1", p: impliedProb(ml.home?.close?.odds ?? ml.home?.open?.odds) },
    { pick: "X", p: impliedProb(ml.draw?.close?.odds ?? ml.draw?.open?.odds) },
    { pick: "2", p: impliedProb(ml.away?.close?.odds ?? ml.away?.open?.odds) },
  ];
  const best = probs.reduce((a, b) => (b.p > a.p ? b : a));
  return best.p > 0 ? best.pick : null;
}

function outcomeFrom(h: number, a: number): Pick {
  return h > a ? "1" : h < a ? "2" : "X";
}

export async function fetchKnockoutFixtures(opts?: {
  revalidate?: number;
}): Promise<KnockoutFixture[]> {
  try {
    const res = await fetch(ESPN_URL, {
      ...(opts?.revalidate
        ? { next: { revalidate: opts.revalidate } }
        : { cache: "no-store" as const }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { events?: EspnFixtureEvent[] };

    const fixtures: KnockoutFixture[] = [];

    for (const e of json.events ?? []) {
      const slug = e.season?.slug as KnockoutRoundKey | undefined;
      if (!slug || !ROUND_ORDER.includes(slug)) continue;
      const comp = e.competitions?.[0];
      if (!comp) continue;
      const homeC = comp.competitors.find((c) => c.homeAway === "home");
      const awayC = comp.competitors.find((c) => c.homeAway === "away");
      if (!homeC || !awayC) continue;

      const status = mapState(e.status?.type?.state ?? "pre");
      const mkSide = (c: EspnFixtureCompetitor): KnockoutSide => {
        const dn = c.team.displayName;
        const real = !isSlot(dn);
        return { label: real ? resolveRoTeam(dn) : roSlot(dn), isReal: real };
      };

      // 90-minute score from scoring plays (falls back to reported score).
      let homeGoals90: number | null = null;
      let awayGoals90: number | null = null;
      if (status === "finished") {
        const details = comp.details ?? [];
        if (details.some((d) => d.scoringPlay)) {
          let h = 0;
          let a = 0;
          for (const d of details) {
            if (!d.scoringPlay || d.shootout) continue;
            if (!inRegulation(d.clock)) continue;
            const v = d.scoreValue ?? 1;
            if (d.team?.id && d.team.id === homeC.team.id) h += v;
            else if (d.team?.id && d.team.id === awayC.team.id) a += v;
          }
          homeGoals90 = h;
          awayGoals90 = a;
        } else {
          const h = Number(homeC.score);
          const a = Number(awayC.score);
          if (Number.isFinite(h) && Number.isFinite(a)) {
            homeGoals90 = h;
            awayGoals90 = a;
          }
        }
      }

      // Current reported score (live or finished) — includes any extra-time
      // goals, unlike the 90' figures above.
      let homeScore: number | null = null;
      let awayScore: number | null = null;
      if (status === "live" || status === "finished") {
        const h = Number(homeC.score);
        const a = Number(awayC.score);
        if (Number.isFinite(h)) homeScore = h;
        if (Number.isFinite(a)) awayScore = a;
      }

      const outcome =
        homeGoals90 !== null && awayGoals90 !== null
          ? outcomeFrom(homeGoals90, awayGoals90)
          : null;

      fixtures.push({
        id: Number(e.id),
        stage: STAGE_BY_KEY[slug],
        roundKey: slug,
        roundTitle: ROUND_TITLE[slug],
        kickoff: e.date ?? null,
        venue: e.venue?.displayName ?? comp.venue?.fullName ?? null,
        status,
        home: mkSide(homeC),
        away: mkSide(awayC),
        bothReal: !isSlot(homeC.team.displayName) && !isSlot(awayC.team.displayName),
        homeGoals90,
        awayGoals90,
        homeScore,
        awayScore,
        minute: status === "live" ? liveClock(e.status) : null,
        outcome,
        favorite: favoriteFromOdds(comp.odds?.[0]),
        odds: decimalOddsFrom(comp.odds?.[0]),
      });
    }

    return fixtures.sort((a, b) => (a.kickoff ?? "") < (b.kickoff ?? "") ? -1 : 1);
  } catch {
    return [];
  }
}
