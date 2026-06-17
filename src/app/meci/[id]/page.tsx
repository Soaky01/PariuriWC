import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { getMatches, getPicks, getPlayers } from "@/lib/dal/data";
import { consensus, picksForMatch } from "@/lib/dal/standings";
import { Scoreline, StatusPill } from "@/components/ui/score";
import { OutcomeTag } from "@/components/ui/pick";
import { ConsensusBar } from "@/components/ui/consensus-bar";
import { PickGrid } from "@/components/match/pick-grid";
import { LiveRefresher } from "@/components/live/live-refresher";
import { Panel, SectionHeading } from "@/components/ui/panel";
import { flag } from "@/lib/utils/teams";
import { formatDayLong, formatTime } from "@/lib/utils/format";
import { fetchMatchEvents, type GoalEvent } from "@/lib/providers/espn-summary";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const matches = await getMatches();
  const m = matches.find((x) => x.id === Number(id));
  return { title: m ? `${m.home} – ${m.away} — CM 2026 × Ciucu` : "Meci" };
}

export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [players, matches, picks] = await Promise.all([
    getPlayers(),
    getMatches(),
    getPicks(),
  ]);
  const match = matches.find((m) => m.id === Number(id));
  if (!match) notFound();

  const goals =
    match.provider_fixture_id && match.status !== "scheduled"
      ? await fetchMatchEvents(
          match.provider_fixture_id,
          match.home,
          match.away,
          { revalidate: 60 }
        )
      : [];

  const matchPicks = picksForMatch(picks, match.id);
  const cons = consensus(picks, match.id);
  const finished = match.status === "finished" && match.outcome !== null;
  const correct =
    finished
      ? [...matchPicks.values()].filter((p) => p === match.outcome).length
      : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {match.status === "live" && <LiveRefresher />}
      <Link
        href="/meciuri"
        className="font-mono text-xs uppercase tracking-wider text-ink-dim hover:text-lime"
      >
        ← Toate meciurile
      </Link>

      {/* scoreboard */}
      <Panel className="relative mt-4 overflow-hidden">
        <div className="chalk-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative px-5 py-7 sm:px-8">
          <div className="mb-5 flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-ink-dim">
              {formatDayLong(match.kickoff_at)} · {formatTime(match.kickoff_at)}
            </span>
            <StatusPill
              status={match.status}
              time={formatTime(match.kickoff_at)}
              minute={match.minute}
            />
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-6">
            <Team name={match.home} align="right" tone="home" />
            <Scoreline
              home={match.home_goals}
              away={match.away_goals}
              status={match.status}
            />
            <Team name={match.away} align="left" tone="away" />
          </div>

          {goals.length > 0 && <GoalEvents goals={goals} />}

          {finished && match.outcome && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <OutcomeTag outcome={match.outcome} />
              <span className="font-mono text-xs uppercase tracking-wider text-ink-dim">
                {correct} din {cons.total} au prins
              </span>
            </div>
          )}

          {cons.total > 0 && (
            <div className="mx-auto mt-6 max-w-md">
              <p className="mb-1.5 text-center font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                Cum a pariat lumea
              </p>
              <ConsensusBar counts={cons.counts} total={cons.total} outcome={match.outcome} />
            </div>
          )}
        </div>
      </Panel>

      {/* picks */}
      <SectionHeading
        className="mt-10"
        kicker="Pronosticuri"
        title="Cine ce a zis"
      />
      <div className="mt-5">
        <PickGrid players={players} picks={matchPicks} match={match} />
      </div>
    </div>
  );
}

function GoalEvents({ goals }: { goals: GoalEvent[] }) {
  const tag = (g: GoalEvent) =>
    g.type === "own-goal" ? "ag" : g.type === "penalty" ? "pen" : null;
  const Line = ({ g, right }: { g: GoalEvent; right?: boolean }) => (
    <div className={cn("flex items-baseline gap-1.5", right && "flex-row-reverse")}>
      <span className="font-mono text-xs tabular-nums text-lime">{g.minute}</span>
      <span className="text-sm text-ink">{g.scorerName}</span>
      {tag(g) && (
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
          ({tag(g)})
        </span>
      )}
    </div>
  );
  return (
    <div className="mt-6 grid grid-cols-2 gap-x-4 border-t border-line pt-5">
      <div className="flex flex-col gap-1.5">
        {goals
          .filter((g) => g.team === "home")
          .map((g, i) => (
            <Line key={i} g={g} />
          ))}
      </div>
      <div className="flex flex-col items-end gap-1.5">
        {goals
          .filter((g) => g.team === "away")
          .map((g, i) => (
            <Line key={i} g={g} right />
          ))}
      </div>
    </div>
  );
}

function Team({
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
      className={cn(
        "flex min-w-0 flex-col gap-1",
        align === "right" ? "items-end text-right" : "items-start text-left"
      )}
    >
      <span className="text-3xl leading-none sm:text-4xl" aria-hidden>
        {flag(name)}
      </span>
      <span
        className={cn(
          "font-display text-xl font-bold uppercase leading-[0.95] tracking-tight sm:text-3xl",
          tone === "home" ? "text-lime" : "text-amber"
        )}
      >
        {name}
      </span>
    </div>
  );
}
