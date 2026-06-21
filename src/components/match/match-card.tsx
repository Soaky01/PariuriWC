import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Match, Pick } from "@/lib/types";
import { teamSlug } from "@/lib/utils/teams";
import { Flag } from "@/components/ui/flag";
import { formatTime, relativeDay, formatDay } from "@/lib/utils/format";
import { StatusPill } from "@/components/ui/score";
import { ConsensusBar } from "@/components/ui/consensus-bar";

function TeamRow({
  name,
  goals,
  win,
  shown,
}: {
  name: string;
  goals: number | null;
  win: boolean;
  shown: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-2.5">
        <Flag name={name} size="sm" />
        <Link
          href={`/echipa/${teamSlug(name)}`}
          className={cn(
            "pointer-events-auto relative z-10 truncate font-display text-xl font-bold uppercase tracking-tight transition-colors hover:text-lime sm:text-2xl",
            shown && !win && "text-ink-dim"
          )}
        >
          {name}
        </Link>
      </span>
      <span
        className={cn(
          "font-mono text-2xl font-bold tabular",
          shown ? (win ? "text-lime" : "text-ink-dim") : "text-ink-faint"
        )}
      >
        {shown && goals !== null ? goals : "–"}
      </span>
    </div>
  );
}

export function MatchCard({
  match,
  consensus,
  missing,
  className,
}: {
  match: Match;
  consensus?: { counts: Record<Pick, number>; total: number };
  missing?: number;
  className?: string;
}) {
  const shown = match.status === "finished" || match.status === "live";
  const homeWin = match.outcome === "1";
  const awayWin = match.outcome === "2";
  const rel = relativeDay(match.kickoff_at);

  return (
    <div
      className={cn(
        "group relative border border-line-strong bg-surface p-4 clip-notch transition-all hover:-translate-y-0.5 hover:shadow-hard-lime",
        className
      )}
    >
      <Link
        href={`/meci/${match.id}`}
        aria-label={`${match.home} – ${match.away}`}
        className="absolute inset-0"
      />
      <div className="pointer-events-none relative mb-3 flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          {rel ? <span className="text-amber">{rel} · </span> : null}
          {formatDay(match.kickoff_at)} · {formatTime(match.kickoff_at)}
        </span>
        <span className="flex items-center gap-2">
          {match.status === "scheduled" && missing != null && missing > 0 && (
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
              {missing} lipsesc
            </span>
          )}
          <StatusPill
            status={match.status}
            time={formatTime(match.kickoff_at)}
            minute={match.minute}
          />
        </span>
      </div>

      <div className="pointer-events-none relative space-y-1.5">
        <TeamRow name={match.home} goals={match.home_goals} win={homeWin} shown={shown} />
        <TeamRow name={match.away} goals={match.away_goals} win={awayWin} shown={shown} />
      </div>

      {consensus && consensus.total > 0 && (
        <ConsensusBar
          className="pointer-events-none relative mt-3.5"
          counts={consensus.counts}
          total={consensus.total}
          outcome={match.outcome}
        />
      )}

      {match.fun_fact && (
        <p className="pointer-events-none relative mt-3 flex gap-1.5 border-t border-line pt-2.5 font-mono text-[11px] leading-snug text-ink-faint">
          <span aria-hidden>💡</span>
          <span className="italic">{match.fun_fact}</span>
        </p>
      )}
    </div>
  );
}
