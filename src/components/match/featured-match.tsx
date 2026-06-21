import Link from "next/link";
import type { Match, Pick, Player } from "@/lib/types";
import { Scoreline, StatusPill } from "@/components/ui/score";
import { OutcomeTag } from "@/components/ui/pick";
import { ConsensusBar } from "@/components/ui/consensus-bar";
import { PickGrid } from "@/components/match/pick-grid";
import { teamSlug } from "@/lib/utils/teams";
import { Flag } from "@/components/ui/flag";
import { formatDayLong, formatTime, relativeDay } from "@/lib/utils/format";
import { Countdown } from "@/components/live/countdown";

export function FeaturedMatch({
  match,
  players,
  picks,
  consensus,
  label,
  missing = [],
}: {
  match: Match;
  players: Player[];
  picks: Map<string, Pick | null>;
  consensus: { counts: Record<Pick, number>; total: number };
  label: string;
  /** Human players who haven't picked this (scheduled) match yet. */
  missing?: Player[];
}) {
  const rel = relativeDay(match.kickoff_at);
  const finished = match.status === "finished" && match.outcome !== null;
  const scheduled = match.status === "scheduled";

  return (
    <div className="border border-line-strong bg-surface clip-notch">
      {/* header band */}
      <div className="flex items-center justify-between border-b border-line bg-bg-2 px-4 py-2.5 sm:px-6">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-lime">
          {label}
        </span>
        <StatusPill
          status={match.status}
          time={formatTime(match.kickoff_at)}
          minute={match.minute}
        />
      </div>

      {/* matchup */}
      <div className="px-4 py-6 sm:px-6">
        <p className="mb-2 text-center font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          {rel ? <span className="text-amber">{rel} · </span> : null}
          {formatDayLong(match.kickoff_at)} · ora {formatTime(match.kickoff_at)}
        </p>
        {match.status === "scheduled" && (
          <p className="mb-4 text-center">
            <Countdown to={match.kickoff_at} />
          </p>
        )}

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-6">
          <TeamSide name={match.home} align="right" tone="home" />
          <Scoreline home={match.home_goals} away={match.away_goals} status={match.status} />
          <TeamSide name={match.away} align="left" tone="away" />
        </div>

        {finished && match.outcome && (
          <div className="mt-5 flex justify-center">
            <OutcomeTag outcome={match.outcome} />
          </div>
        )}

        {consensus.total > 0 && (
          <div className="mx-auto mt-5 max-w-sm">
            <ConsensusBar
              counts={consensus.counts}
              total={consensus.total}
              outcome={match.outcome}
            />
          </div>
        )}

        {scheduled && (
          <div className="mx-auto mt-5 max-w-md">
            {missing.length === 0 ? (
              <p className="text-center font-mono text-xs font-bold uppercase tracking-wider text-lime">
                ✓ Toți au pariat
              </p>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber">
                  🔔 {missing.length} încă n-au pariat:
                </span>
                {missing.map((p) => (
                  <span
                    key={p.slug}
                    className="border border-line bg-bg-2 px-2 py-0.5 font-display text-sm font-bold uppercase tracking-tight text-ink-dim"
                  >
                    {p.name}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* who guessed what */}
      <div className="border-t border-line px-4 py-5 sm:px-6">
        <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ink-dim">
          Ce a zis fiecare
        </p>
        <PickGrid players={players} picks={picks} match={match} />
      </div>

      <Link
        href={`/meci/${match.id}`}
        className="block border-t border-line px-4 py-3 text-center font-display text-sm font-bold uppercase tracking-wide text-ink-dim transition-colors hover:bg-surface-2 hover:text-lime"
      >
        Detalii meci →
      </Link>
    </div>
  );
}

function TeamSide({
  name,
  align,
  tone,
}: {
  name: string;
  align: "left" | "right";
  tone: "home" | "away";
}) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-1 ${
        align === "right" ? "items-end text-right" : "items-start text-left"
      }`}
    >
      <Flag name={name} size="lg" className="shadow-hard sm:h-9 sm:w-[3.375rem]" />
      <Link
        href={`/echipa/${teamSlug(name)}`}
        className={`font-display text-xl font-extrabold uppercase leading-[0.95] tracking-tight transition-opacity hover:opacity-80 sm:text-2xl ${
          tone === "home" ? "text-lime" : "text-amber"
        }`}
      >
        {name}
      </Link>
    </div>
  );
}
