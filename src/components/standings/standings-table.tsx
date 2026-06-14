import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { StandingRow } from "@/lib/types";
import { TierBadge } from "@/components/ui/tier-badge";
import { percent } from "@/lib/utils/format";

export function StandingsTable({
  rows,
  compact = false,
}: {
  rows: StandingRow[];
  compact?: boolean;
}) {
  const maxPoints = Math.max(1, ...rows.map((r) => r.points));

  return (
    <div className="divide-y divide-line border border-line-strong bg-surface clip-notch">
      {rows.map((row) => {
        const leader = row.rank === 1 && row.tier === "lion";
        return (
          <Link
            key={row.player.slug}
            href={`/jucator/${row.player.slug}`}
            className={cn(
              "group relative flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-surface-2 sm:gap-4 sm:px-4",
              leader && "bg-lime/[0.06]"
            )}
          >
            {/* rank */}
            <span
              className={cn(
                "w-7 shrink-0 text-center font-mono text-lg font-bold tabular",
                leader ? "text-lime" : "text-ink-faint"
              )}
            >
              {row.rank}
            </span>

            <TierBadge tier={row.tier} className="shrink-0" />

            {/* name + bar */}
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
                  {row.player.name}
                </span>
                {row.player.is_ai && (
                  <span className="shrink-0 border border-amber/50 px-1.5 font-mono text-[9px] font-bold uppercase tracking-wider text-amber">
                    BOT
                  </span>
                )}
                {row.streak >= 3 && (
                  <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider text-lime">
                    {row.streak} la rând
                  </span>
                )}
              </span>
              {!compact && (
                <span className="mt-1 flex h-1 w-full max-w-[16rem] overflow-hidden bg-bg">
                  <span
                    className="bg-lime/70"
                    style={{ width: `${(row.points / maxPoints) * 100}%` }}
                  />
                </span>
              )}
            </span>

            {/* accuracy */}
            {!compact && (
              <span className="hidden w-16 shrink-0 text-right font-mono text-xs uppercase tracking-wider text-ink-dim sm:block">
                {row.played ? percent(row.accuracy) : "—"}
              </span>
            )}

            {/* points */}
            <span className="w-12 shrink-0 text-right">
              <span
                className={cn(
                  "font-mono text-2xl font-bold tabular sm:text-3xl",
                  leader ? "text-lime" : "text-ink"
                )}
              >
                {row.points}
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
