import Link from "next/link";
import type { ChampionPick, Player } from "@/lib/types";
import { PlayerChip } from "@/components/ui/player-chip";
import { flag } from "@/lib/utils/teams";

/** Who bet on which team to win the World Cup, grouped by team. */
export function ChampionBoard({
  champions,
  players,
}: {
  champions: ChampionPick[];
  players: Player[];
}) {
  const bySlug = new Map(players.map((p) => [p.slug, p]));
  const byTeam = new Map<string, Player[]>();
  for (const c of champions) {
    const p = bySlug.get(c.player_slug);
    if (!p) continue;
    if (!byTeam.has(c.team)) byTeam.set(c.team, []);
    byTeam.get(c.team)!.push(p);
  }
  const groups = [...byTeam.entries()].sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "ro")
  );

  if (groups.length === 0) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {groups.map(([team, backers]) => (
        <div key={team} className="border border-line-strong bg-surface p-4 clip-notch">
          <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
            <span className="flex min-w-0 items-center gap-2">
              <span className="text-2xl" aria-hidden>
                {flag(team)}
              </span>
              <span className="truncate font-display text-2xl font-black uppercase tracking-tight">
                {team}
              </span>
            </span>
            <span className="shrink-0 font-mono text-xs uppercase tracking-wider text-amber">
              {backers.length} {backers.length === 1 ? "vot" : "voturi"}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {backers.map((p) => (
              <Link
                key={p.slug}
                href={`/jucator/${p.slug}`}
                className="flex items-center gap-1.5 border border-line bg-bg-2 px-2 py-1 transition-colors hover:border-lime"
              >
                <PlayerChip player={p} size="sm" />
                <span className="font-display text-sm font-bold uppercase tracking-tight">
                  {p.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
