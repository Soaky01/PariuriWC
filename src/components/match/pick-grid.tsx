import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Match, Pick, Player } from "@/lib/types";
import { PickPill } from "@/components/ui/pick";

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
        const state = !finished
          ? pick
            ? "neutral"
            : "pending"
          : pick === null
            ? "pending"
            : pick === match.outcome
              ? "correct"
              : "wrong";
        return (
          <Link
            key={p.slug}
            href={`/jucator/${p.slug}`}
            className={cn(
              "flex items-center gap-3 border border-line bg-bg-2 px-3 py-2 transition-colors hover:border-lime",
              p.is_ai && "border-amber/40",
              state === "correct" && "border-lime/50 bg-lime/5"
            )}
          >
            <PickPill pick={pick} state={state} size="sm" />
            <span className="truncate font-display text-lg font-bold uppercase tracking-tight">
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
