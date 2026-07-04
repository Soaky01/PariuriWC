import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Stage, StandingRow } from "@/lib/types";
import { TierBadge } from "@/components/ui/tier-badge";
import { PlayerChip } from "@/components/ui/player-chip";
import { Sparkline } from "@/components/ui/sparkline";
import { STAGE_LABEL } from "@/lib/dal/standings";
import { percent } from "@/lib/utils/format";

function Movement({ delta, tone }: { delta?: number; tone: "default" | "live" }) {
  if (delta === undefined) return null;
  const up = tone === "live" ? "text-red" : "text-lime";
  if (delta > 0)
    return <span className={cn("font-mono text-[10px] font-bold", up)}>▲{delta}</span>;
  if (delta < 0)
    return <span className="font-mono text-[10px] font-bold text-red">▼{-delta}</span>;
  return <span className="font-mono text-[10px] text-ink-faint">–</span>;
}

export function StandingRowItem({
  row,
  maxPoints,
  compact = false,
  showMovement = false,
  movementTone = "default",
  spark,
  stageBreakdown,
  stageKeys = [],
}: {
  row: StandingRow;
  maxPoints: number;
  compact?: boolean;
  showMovement?: boolean;
  movementTone?: "default" | "live";
  spark?: number[];
  stageBreakdown?: Record<string, number>;
  stageKeys?: Stage[];
}) {
  const showStages = !compact && stageKeys.length > 1;
  const leader = row.rank === 1 && row.tier === "lion";
  return (
    <Link
      href={`/jucator/${row.player.slug}`}
      className={cn(
        "group relative flex items-center gap-2.5 px-3 py-2.5 transition-colors hover:bg-surface-2 sm:gap-3 sm:px-4",
        leader && "bg-lime/[0.06]"
      )}
    >
      <span
        className={cn(
          "w-6 shrink-0 text-center font-mono text-lg font-bold tabular",
          leader ? "text-lime" : "text-ink-faint"
        )}
      >
        {row.rank}
      </span>

      {showMovement && (
        <span className="w-7 shrink-0 text-center">
          <Movement delta={row.delta} tone={movementTone} />
        </span>
      )}

      <PlayerChip player={row.player} size="sm" />

      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate font-display text-xl font-bold uppercase tracking-tight sm:text-2xl">
            {row.player.name}
          </span>
          <TierBadge tier={row.tier} className="shrink-0" />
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
        {showStages ? (
          <span className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            {stageKeys.map((s) => (
              <span key={s}>
                {STAGE_LABEL[s]}{" "}
                <span className="font-bold tabular text-ink-dim">
                  {stageBreakdown?.[s] ?? 0}
                </span>
              </span>
            ))}
          </span>
        ) : (
          !compact && (
            <span className="mt-1 flex h-1 w-full max-w-[16rem] overflow-hidden bg-bg">
              <span
                className="bg-lime/70"
                style={{ width: `${(row.points / maxPoints) * 100}%` }}
              />
            </span>
          )
        )}
      </span>

      {!compact && spark && spark.length > 1 && (
        <Sparkline
          data={spark}
          className="hidden h-7 w-16 shrink-0 md:block"
          stroke={leader ? "var(--lime)" : "var(--ink-faint)"}
        />
      )}

      {!compact && (
        <span className="hidden w-14 shrink-0 text-right font-mono text-xs uppercase tracking-wider text-ink-dim sm:block">
          {row.played ? percent(row.accuracy) : "—"}
        </span>
      )}

      <span className="w-11 shrink-0 text-right">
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
}
