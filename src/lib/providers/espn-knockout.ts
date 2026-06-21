import { resolveRoTeam } from "./team-map";
import type { MatchStatus } from "@/lib/types";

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

const ROUND_ORDER: KnockoutRoundKey[] = [
  "round-of-32",
  "round-of-16",
  "quarterfinals",
  "semifinals",
  "3rd-place-match",
  "final",
];

const ROUND_TITLE: Record<KnockoutRoundKey, string> = {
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
  status?: { type?: { state?: string } };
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
