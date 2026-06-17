import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Match, Pick, Player } from "@/lib/types";
import { liveOutcome } from "@/lib/dal/insights";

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
  const live = match.status === "live";
  const provisional = live ? liveOutcome(match) : null;

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {players.map((p, i) => {
        const pick = picks.get(p.slug) ?? null;
        const correct = finished && pick !== null && pick === match.outcome;
        const wrong = finished && pick !== null && pick !== match.outcome;
        const winningNow = live && provisional !== null && pick === provisional;
        return (
          <Link
            key={p.slug}
            href={`/jucator/${p.slug}`}
            style={{ animationDelay: `${Math.min(i, 12) * 0.03}s` }}
            className={cn(
              "animate-rise relative flex items-center gap-3 border border-line bg-bg-2 px-3 py-2 transition-colors hover:border-lime",
              p.is_ai && "border-amber/40",
              correct && "border-lime/50",
              winningNow && "border-lime/60 bg-lime/[0.06]",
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
              <span
                className={cn(
                  "font-mono text-[9px] font-bold uppercase tracking-wider text-amber",
                  !winningNow && "ml-auto"
                )}
              >
                BOT
              </span>
            )}
            {winningNow && (
              <span className="ml-auto flex shrink-0 items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-wider text-lime">
                <span className="h-1.5 w-1.5 animate-live bg-lime" aria-hidden />
                acum
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
