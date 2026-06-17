import { matchKeys, normalizeTeam, RO_TO_EN } from "./team-map";

/**
 * Per-match detail from ESPN's undocumented summary endpoint, keyed by the ESPN
 * event id we store as `provider_fixture_id`. One request returns goals, cards,
 * subs, team stats, venue/officials and lineups — we parse the lot here.
 *
 * Endpoint: …/soccer/fifa.world/summary?event={id}
 * Every team in the response is mapped back to OUR home/away by name, so it
 * survives any home/away swap in our seed.
 */

export type GoalType = "goal" | "own-goal" | "penalty";
export type Side = "home" | "away";

export interface GoalEvent {
  minute: string;
  scorerName: string;
  team: Side;
  type: GoalType;
}
export interface CardEvent {
  minute: string;
  player: string;
  team: Side;
  color: "yellow" | "red";
}
export interface SubEvent {
  minute: string;
  team: Side;
  on: string;
  off: string;
}
export interface MatchInfo {
  venue?: string;
  city?: string;
  attendance?: number;
  referee?: string;
}
export interface StatRow {
  label: string;
  home: string;
  away: string;
}
export interface LineupPlayer {
  name: string;
  number?: string;
  pos?: string;
}
export interface TeamLineup {
  formation?: string;
  starters: LineupPlayer[];
  bench: LineupPlayer[];
}
export type FormResult = "W" | "L" | "D";
export interface FormGame {
  result: FormResult;
  score: string;
  opponent: string;
  date: string;
}
export interface MatchSummary {
  goals: GoalEvent[];
  cards: CardEvent[];
  subs: SubEvent[];
  info: MatchInfo;
  stats: StatRow[];
  lineups: { home?: TeamLineup; away?: TeamLineup };
  form: { home: FormGame[]; away: FormGame[] };
}

const EMPTY: MatchSummary = {
  goals: [],
  cards: [],
  subs: [],
  info: {},
  stats: [],
  lineups: {},
  form: { home: [], away: [] },
};

// Curated stat lines (ESPN `name` -> Romanian label). `pct` appends a %.
const STAT_LABELS: { name: string; label: string; pct?: boolean }[] = [
  { name: "possessionPct", label: "Posesie", pct: true },
  { name: "totalShots", label: "Șuturi" },
  { name: "shotsOnTarget", label: "Pe poartă" },
  { name: "wonCorners", label: "Cornere" },
  { name: "foulsCommitted", label: "Faulturi" },
  { name: "offsides", label: "Ofsaiduri" },
  { name: "saves", label: "Parări" },
  { name: "accuratePasses", label: "Pase reușite" },
];

interface EspnAthlete {
  displayName?: string;
}
interface EspnEvent {
  clock?: { displayValue?: string };
  type?: { text?: string };
  scoringPlay?: boolean;
  ownGoal?: boolean;
  penaltyKick?: boolean;
  team?: { displayName?: string };
  participants?: { athlete?: EspnAthlete }[];
}
interface EspnStat {
  name?: string;
  displayValue?: string;
}
interface EspnRosterEntry {
  starter?: boolean;
  active?: boolean;
  jersey?: string;
  athlete?: EspnAthlete;
  position?: { abbreviation?: string };
}
interface EspnRoster {
  team?: { displayName?: string };
  formation?: string;
  roster?: EspnRosterEntry[];
}
interface EspnFormEvent {
  gameResult?: string;
  score?: string;
  gameDate?: string;
  opponent?: { displayName?: string };
}
interface EspnLastFive {
  team?: { displayName?: string };
  events?: EspnFormEvent[];
}
interface EspnSummaryRoot {
  header?: { competitions?: { details?: EspnEvent[] }[] };
  keyEvents?: EspnEvent[];
  boxscore?: { teams?: { team?: { displayName?: string }; statistics?: EspnStat[] }[] };
  rosters?: EspnRoster[];
  lastFiveGames?: EspnLastFive[];
  gameInfo?: {
    venue?: { fullName?: string; address?: { city?: string; country?: string } };
    attendance?: number;
    officials?: { displayName?: string; position?: { displayName?: string } }[];
  };
}

function keysFor(roName: string): string[] {
  return matchKeys(RO_TO_EN[roName] ?? roName);
}

export async function fetchMatchSummary(
  espnEventId: number,
  homeRo: string,
  awayRo: string,
  opts?: { revalidate?: number }
): Promise<MatchSummary> {
  try {
    const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/summary?event=${espnEventId}`;
    const res = await fetch(url, {
      ...(opts?.revalidate
        ? { next: { revalidate: opts.revalidate } }
        : { cache: "no-store" as const }),
    });
    if (!res.ok) return EMPTY;
    const json = (await res.json()) as EspnSummaryRoot;

    const awayKeys = keysFor(awayRo);
    const sideOf = (espnName?: string): Side =>
      awayKeys.includes(normalizeTeam(espnName ?? "")) ? "away" : "home";

    return {
      goals: parseGoals(json, sideOf),
      cards: parseCards(json, sideOf),
      subs: parseSubs(json, sideOf),
      stats: parseStats(json, sideOf),
      lineups: parseLineups(json, sideOf),
      form: parseForm(json, sideOf),
      info: parseInfo(json),
    };
  } catch {
    return EMPTY;
  }
}

function parseGoals(json: EspnSummaryRoot, sideOf: (n?: string) => Side): GoalEvent[] {
  const details = json.header?.competitions?.[0]?.details ?? [];
  const goals: GoalEvent[] = [];
  for (const d of details) {
    if (!d.scoringPlay) continue;
    goals.push({
      minute: d.clock?.displayValue ?? "",
      scorerName: d.participants?.[0]?.athlete?.displayName ?? "Necunoscut",
      team: sideOf(d.team?.displayName),
      type: d.ownGoal ? "own-goal" : d.penaltyKick ? "penalty" : "goal",
    });
  }
  return goals;
}

function parseCards(json: EspnSummaryRoot, sideOf: (n?: string) => Side): CardEvent[] {
  const cards: CardEvent[] = [];
  for (const e of json.keyEvents ?? []) {
    const t = e.type?.text ?? "";
    if (!t.includes("Card")) continue;
    cards.push({
      minute: e.clock?.displayValue ?? "",
      player: e.participants?.[0]?.athlete?.displayName ?? "",
      team: sideOf(e.team?.displayName),
      color: t.includes("Red") ? "red" : "yellow",
    });
  }
  return cards;
}

function parseSubs(json: EspnSummaryRoot, sideOf: (n?: string) => Side): SubEvent[] {
  const subs: SubEvent[] = [];
  for (const e of json.keyEvents ?? []) {
    if (e.type?.text !== "Substitution") continue;
    subs.push({
      minute: e.clock?.displayValue ?? "",
      team: sideOf(e.team?.displayName),
      on: e.participants?.[0]?.athlete?.displayName ?? "",
      off: e.participants?.[1]?.athlete?.displayName ?? "",
    });
  }
  return subs;
}

function parseStats(json: EspnSummaryRoot, sideOf: (n?: string) => Side): StatRow[] {
  const bySide: Record<Side, Map<string, string>> = { home: new Map(), away: new Map() };
  for (const t of json.boxscore?.teams ?? []) {
    const side = sideOf(t.team?.displayName);
    for (const s of t.statistics ?? []) {
      if (s.name && s.displayValue != null) bySide[side].set(s.name, s.displayValue);
    }
  }
  const rows: StatRow[] = [];
  for (const { name, label, pct } of STAT_LABELS) {
    const h = bySide.home.get(name);
    const a = bySide.away.get(name);
    if (h == null && a == null) continue;
    const fmt = (v?: string) => (v == null ? "–" : pct ? `${v}%` : v);
    rows.push({ label, home: fmt(h), away: fmt(a) });
  }
  return rows;
}

function parseLineups(
  json: EspnSummaryRoot,
  sideOf: (n?: string) => Side
): { home?: TeamLineup; away?: TeamLineup } {
  const out: { home?: TeamLineup; away?: TeamLineup } = {};
  for (const r of json.rosters ?? []) {
    const side = sideOf(r.team?.displayName);
    const starters: LineupPlayer[] = [];
    const bench: LineupPlayer[] = [];
    for (const p of r.roster ?? []) {
      const player: LineupPlayer = {
        name: p.athlete?.displayName ?? "",
        number: p.jersey,
        pos: p.position?.abbreviation,
      };
      if (!player.name) continue;
      if (p.starter) starters.push(player);
      else if (p.active !== false) bench.push(player);
    }
    // Pre-match the roster shells come back empty — skip until there's an XI.
    if (starters.length > 0 || bench.length > 0) {
      out[side] = { formation: r.formation, starters, bench };
    }
  }
  return out;
}

function parseForm(
  json: EspnSummaryRoot,
  sideOf: (n?: string) => Side
): { home: FormGame[]; away: FormGame[] } {
  const out: { home: FormGame[]; away: FormGame[] } = { home: [], away: [] };
  for (const t of json.lastFiveGames ?? []) {
    const side = sideOf(t.team?.displayName);
    out[side] = (t.events ?? [])
      .map((e) => ({
        result: (e.gameResult === "W" ? "W" : e.gameResult === "L" ? "L" : "D") as FormResult,
        score: e.score ?? "",
        opponent: e.opponent?.displayName ?? "",
        date: e.gameDate ?? "",
      }))
      .slice(0, 5);
  }
  return out;
}

function parseInfo(json: EspnSummaryRoot): MatchInfo {
  const gi = json.gameInfo;
  const ref = gi?.officials?.find((o) => o.position?.displayName === "Referee");
  return {
    venue: gi?.venue?.fullName,
    city: gi?.venue?.address?.city,
    attendance: gi?.attendance,
    referee: ref?.displayName,
  };
}
