import { resolveRoTeam } from "./team-map";

export interface GroupTeam {
  name: string; // Romanian label
  rank: number;
  played: number;
  win: number;
  draw: number;
  loss: number;
  gd: number;
  points: number;
}

export interface Group {
  name: string;
  teams: GroupTeam[];
}

interface EspnStat {
  name?: string;
  type?: string;
  value?: number;
}
interface EspnEntry {
  team: { displayName: string };
  stats: EspnStat[];
}
interface EspnChild {
  name?: string;
  standings?: { entries?: EspnEntry[] };
}

const STANDINGS_URL =
  "https://site.api.espn.com/apis/v2/sports/soccer/fifa.world/standings?season=2026";

function stat(stats: EspnStat[], names: string[]): number {
  for (const n of names) {
    const s = stats.find((x) => x.name === n || x.type === n);
    if (s && typeof s.value === "number") return s.value;
  }
  return 0;
}

export async function fetchGroups(opts?: { revalidate?: number }): Promise<Group[]> {
  try {
    const res = await fetch(STANDINGS_URL, {
      ...(opts?.revalidate
        ? { next: { revalidate: opts.revalidate } }
        : { cache: "no-store" as const }),
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { children?: EspnChild[] };
    const groups: Group[] = [];

    for (const child of json.children ?? []) {
      const entries = child.standings?.entries ?? [];
      if (!entries.length) continue;
      const teams = entries.map<GroupTeam>((e) => ({
        name: resolveRoTeam(e.team.displayName),
        rank: stat(e.stats, ["rank"]),
        played: stat(e.stats, ["gamesPlayed"]),
        win: stat(e.stats, ["wins"]),
        draw: stat(e.stats, ["ties", "draws"]),
        loss: stat(e.stats, ["losses"]),
        gd: stat(e.stats, ["pointDifferential"]),
        points: stat(e.stats, ["points"]),
      }));
      teams.sort(
        (a, b) =>
          (a.rank || 99) - (b.rank || 99) ||
          b.points - a.points ||
          b.gd - a.gd ||
          a.name.localeCompare(b.name, "ro")
      );
      groups.push({ name: child.name ?? "Grupă", teams });
    }
    return groups;
  } catch {
    return [];
  }
}
