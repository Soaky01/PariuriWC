import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Pick } from "@/lib/types";
import type { KnockoutFixture } from "@/lib/providers/espn-knockout";
import { teamSlug, teamNameFromSlug } from "@/lib/utils/teams";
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
  const known = teamNameFromSlug(teamSlug(name));
  const label = (
    <span
      className={cn(
        "truncate font-display text-xl font-bold uppercase tracking-tight sm:text-2xl",
        shown && !win && "text-ink-dim"
      )}
    >
      {name}
    </span>
  );
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-2.5">
        <Flag name={name} size="sm" />
        {known ? (
          <Link
            href={`/echipa/${teamSlug(name)}`}
            className="pointer-events-auto relative z-10 min-w-0 transition-colors hover:text-lime"
          >
            {label}
          </Link>
        ) : (
          label
        )}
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

/** Match card for a knockout fixture — same look as MatchCard, links to the
 *  knockout detail page and shows the knockout-pick consensus. */
export function KnockoutMatchCard({
  fixture: f,
  consensus,
  className,
}: {
  fixture: KnockoutFixture;
  consensus?: { counts: Record<Pick, number>; total: number };
  className?: string;
}) {
  const live = f.status === "live";
  const shown = f.status === "finished" || live;
  const rel = relativeDay(f.kickoff);

  return (
    <div
      className={cn(
        "group relative border border-line-strong bg-surface p-4 clip-notch transition-all hover:-translate-y-0.5 hover:shadow-hard-lime",
        className
      )}
    >
      <Link
        href={`/eliminatorii/${f.id}`}
        aria-label={`${f.home.label} – ${f.away.label}`}
        className="absolute inset-0"
      />
      <div className="pointer-events-none relative mb-3 flex items-center justify-between gap-2">
        <span className="truncate font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          <span className="text-lime">{f.roundTitle} · </span>
          {rel ? <span className="text-amber">{rel} · </span> : null}
          {formatDay(f.kickoff)} · {formatTime(f.kickoff)}
        </span>
        <StatusPill status={f.status} time={formatTime(f.kickoff)} minute={f.minute} />
      </div>

      <div className="pointer-events-none relative space-y-1.5">
        <TeamRow name={f.home.label} goals={live ? f.homeScore : f.homeGoals90} win={f.outcome === "1"} shown={shown} />
        <TeamRow name={f.away.label} goals={live ? f.awayScore : f.awayGoals90} win={f.outcome === "2"} shown={shown} />
      </div>

      {consensus && consensus.total > 0 && (
        <ConsensusBar
          className="pointer-events-none relative mt-3.5"
          counts={consensus.counts}
          total={consensus.total}
          outcome={f.status === "finished" ? f.outcome : null}
        />
      )}
    </div>
  );
}
