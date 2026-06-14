import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Match, Pick, Player } from "@/lib/types";

// Same colour language as the consensus bar: 1 = green, X = grey, 2 = orange.
const VOTE_NAME: Record<Pick, string> = {
  "1": "text-lime",
  X: "text-ink-dim",
  "2": "text-amber",
};
const VOTE_PILL: Record<Pick, string> = {
  "1": "bg-lime text-on-lime border-lime",
  X: "bg-ink-dim text-bg border-ink-dim",
  "2": "bg-amber text-on-amber border-amber",
};

export function PickGrid({
  players,
  picks,
  match,
}: {
  players: Player[];
  picks: Map<string, Pick | null>;
  match: Match;
}) {
  const finished = match.status === "finished" && match.outcome !== null;

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {players.map((p) => {
        const pick = picks.get(p.slug) ?? null;
        const correct = finished && pick !== null && pick === match.outcome;
        const wrong = finished && pick !== null && pick !== match.outcome;
        return (
          <Link
            key={p.slug}
            href={`/jucator/${p.slug}`}
            className={cn(
              "flex items-center gap-3 border border-line bg-bg-2 px-3 py-2 transition-colors hover:border-lime",
              p.is_ai && "border-amber/40",
              correct && "border-lime/50",
              wrong && "opacity-45"
            )}
          >
            <span
              className={cn(
                "inline-grid h-7 w-7 shrink-0 place-items-center border font-mono text-sm font-bold tabular clip-chip",
                pick
                  ? VOTE_PILL[pick]
                  : "border-line-strong bg-transparent text-ink-faint"
              )}
            >
              {pick ?? "·"}
            </span>
            <span
              className={cn(
                "truncate font-display text-lg font-bold uppercase tracking-tight",
                pick ? VOTE_NAME[pick] : "text-ink-faint"
              )}
            >
              {p.name}
            </span>
            {p.is_ai && (
              <span className="ml-auto font-mono text-[9px] font-bold uppercase tracking-wider text-amber">
                BOT
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
