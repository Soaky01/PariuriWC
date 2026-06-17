import { matchKeys, normalizeTeam, RO_TO_EN } from "./team-map";

/**
 * Goal scorers for a single match from ESPN's undocumented summary endpoint,
 * keyed by the ESPN event id we already store as `provider_fixture_id`.
 *
 * Endpoint: …/soccer/fifa.world/summary?event={id}
 * Goals live in header.competitions[0].details where scoringPlay === true.
 * The scorer is participants[0].athlete.displayName; the minute is the ready
 * to print clock.displayValue ("9'", "45'+5'"). Each goal's `team.displayName`
 * is the side that benefits, so own goals are already credited correctly — we
 * map it back to OUR home/away by name to survive any home/away swap.
 */

export type GoalType = "goal" | "own-goal" | "penalty";

export interface GoalEvent {
  minute: string;
  scorerName: string;
  team: "home" | "away";
  type: GoalType;
}

interface EspnDetail {
  clock?: { displayValue?: string };
  scoringPlay?: boolean;
  ownGoal?: boolean;
  penaltyKick?: boolean;
  team?: { displayName?: string };
  participants?: { athlete?: { displayName?: string } }[];
}
interface EspnSummaryRoot {
  header?: { competitions?: { details?: EspnDetail[] }[] };
}

function keysFor(roName: string): string[] {
  return matchKeys(RO_TO_EN[roName] ?? roName);
}

export async function fetchMatchEvents(
  espnEventId: number,
  homeRo: string,
  awayRo: string,
  opts?: { revalidate?: number }
): Promise<GoalEvent[]> {
  try {
    const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/fifa.world/summary?event=${espnEventId}`;
    const res = await fetch(url, {
      ...(opts?.revalidate
        ? { next: { revalidate: opts.revalidate } }
        : { cache: "no-store" as const }),
    });
    if (!res.ok) return [];

    const json = (await res.json()) as EspnSummaryRoot;
    const details = json.header?.competitions?.[0]?.details ?? [];

    const awayKeys = keysFor(awayRo);

    const goals: GoalEvent[] = [];
    for (const d of details) {
      if (!d.scoringPlay) continue;
      const espnTeam = normalizeTeam(d.team?.displayName ?? "");
      const team: "home" | "away" = awayKeys.includes(espnTeam) ? "away" : "home";
      goals.push({
        minute: d.clock?.displayValue ?? "",
        scorerName: d.participants?.[0]?.athlete?.displayName ?? "Necunoscut",
        team,
        type: d.ownGoal ? "own-goal" : d.penaltyKick ? "penalty" : "goal",
      });
    }
    return goals;
  } catch {
    return [];
  }
}
