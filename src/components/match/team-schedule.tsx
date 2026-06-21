"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Match } from "@/lib/types";
import { teamSlug } from "@/lib/utils/teams";
import { Flag } from "@/components/ui/flag";
import { formatDay, formatTime } from "@/lib/utils/format";

function TeamColumn({
  team,
  matches,
  currentId,
}: {
  team: string;
  matches: Match[];
  currentId: number;
}) {
  return (
    <div>
      <Link
        href={`/echipa/${teamSlug(team)}`}
        className="group flex items-center gap-2 border-b border-line pb-2 font-display text-lg font-bold uppercase tracking-tight transition-colors hover:text-lime"
      >
        <Flag name={team} size="sm" />
        <span className="truncate">{team}</span>
        <span className="ml-auto font-mono text-[10px] tracking-wider text-ink-faint group-hover:text-lime">
          parcurs →
        </span>
      </Link>
      <ol className="mt-2 space-y-1">
        {matches.map((m) => {
          const isCurrent = m.id === currentId;
          const opp = m.home === team ? m.away : m.home;
          const finished = m.status === "finished";
          const myGoals = m.home === team ? m.home_goals : m.away_goals;
          const oppGoals = m.home === team ? m.away_goals : m.home_goals;
          const result =
            finished && myGoals !== null && oppGoals !== null
              ? myGoals > oppGoals
                ? "win"
                : myGoals === oppGoals
                  ? "draw"
                  : "loss"
              : null;
          const Row = (
            <span className="flex items-center gap-2">
              <span
                className={cn(
                  "w-9 shrink-0 font-mono text-[10px] uppercase tracking-wider",
                  isCurrent ? "text-amber" : "text-ink-faint"
                )}
              >
                {finished ? "fin" : formatTime(m.kickoff_at)}
              </span>
              <Flag name={opp} size="xs" />
              <span className="min-w-0 flex-1 truncate font-display text-sm font-bold uppercase tracking-tight">
                {opp}
              </span>
              {finished && myGoals !== null && oppGoals !== null ? (
                <span
                  className={cn(
                    "font-mono text-xs font-bold tabular",
                    result === "win"
                      ? "text-lime"
                      : result === "loss"
                        ? "text-red"
                        : "text-ink-dim"
                  )}
                >
                  {myGoals}-{oppGoals}
                </span>
              ) : (
                <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                  {formatDay(m.kickoff_at)}
                </span>
              )}
            </span>
          );
          return (
            <li key={m.id}>
              {isCurrent ? (
                <span className="flex items-center gap-2 border border-amber/40 bg-amber/[0.06] px-2 py-1.5 clip-chip">
                  {Row}
                </span>
              ) : (
                <Link
                  href={`/meci/${m.id}`}
                  className="flex items-center gap-2 border border-line bg-bg-2 px-2 py-1.5 transition-colors clip-chip hover:border-lime/60"
                >
                  {Row}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function TeamSchedule({
  home,
  away,
  homeMatches,
  awayMatches,
  currentId,
}: {
  home: string;
  away: string;
  homeMatches: Match[];
  awayMatches: Match[];
  currentId: number;
}) {
  const [open, setOpen] = useState(false);
  if (homeMatches.length <= 1 && awayMatches.length <= 1) return null;

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-center gap-2 border border-line-strong bg-surface px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-ink-dim transition-colors clip-chip hover:text-lime"
      >
        {open ? "Ascunde parcursul echipelor" : "Parcursul echipelor la turneu"}
        <span className={cn("transition-transform", open && "rotate-180")} aria-hidden>
          ▾
        </span>
      </button>

      {open && (
        <div className="mt-4 grid gap-5 border border-line bg-surface p-4 clip-notch sm:grid-cols-2">
          <TeamColumn team={home} matches={homeMatches} currentId={currentId} />
          <TeamColumn team={away} matches={awayMatches} currentId={currentId} />
        </div>
      )}
    </div>
  );
}
