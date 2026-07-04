import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { getPlayers } from "@/lib/dal/data";
import { getKnockoutFixtures, getKoPicks, aiKoPick } from "@/lib/dal/knockout";
import { fetchMatchSummary } from "@/lib/providers/espn-summary";
import type { KnockoutFixture } from "@/lib/providers/espn-knockout";
import type { Match, Pick, Player } from "@/lib/types";
import { MatchDetails } from "@/components/match/match-details";
import { MatchScoreBets } from "@/components/score/match-score-bets";
import { GoalEvents } from "@/components/match/goal-events";
import { ConsensusBar } from "@/components/ui/consensus-bar";
import { OutcomeTag } from "@/components/ui/pick";
import { Panel, SectionHeading } from "@/components/ui/panel";
import { Flag } from "@/components/ui/flag";
import { LiveRefresher } from "@/components/live/live-refresher";
import { teamSlug, teamNameFromSlug } from "@/lib/utils/teams";
import { formatDayLong, formatTime } from "@/lib/utils/format";

export const revalidate = 60;

const VOTE_PILL: Record<Pick, string> = {
  "1": "bg-lime text-on-lime border-lime",
  X: "bg-ink-dim text-bg border-ink-dim",
  "2": "bg-amber text-on-amber border-amber",
};

async function findFixture(id: string): Promise<KnockoutFixture | null> {
  const fixtures = await getKnockoutFixtures();
  return fixtures.find((f) => f.id === Number(id)) ?? null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const f = await findFixture(id);
  return {
    title: f ? `${f.home.label} – ${f.away.label} — Eliminatorii CM 2026` : "Meci eliminatoriu",
  };
}

export default async function KnockoutMatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [players, koPicks, f] = await Promise.all([
    getPlayers(),
    getKoPicks(),
    findFixture(id),
  ]);
  if (!f) notFound();

  const finished = f.status === "finished" && f.outcome !== null;
  const summary = f.bothReal
    ? await fetchMatchSummary(f.id, f.home.label, f.away.label, { revalidate: 60 })
    : null;

  // who picked what (humans from Supabase, AI computed)
  const humans = players.filter((p) => !p.is_ai);
  const ai = players.find((p) => p.is_ai);
  const pickBySlug = new Map<string, Pick>();
  for (const p of koPicks) if (p.match_id === f.id) pickBySlug.set(p.player_slug, p.pick);
  const counts: Record<Pick, number> = { "1": 0, X: 0, "2": 0 };
  let total = 0;
  for (const p of humans) {
    const pk = pickBySlug.get(p.slug);
    if (pk) {
      counts[pk]++;
      total++;
    }
  }
  const callers = finished
    ? humans.filter((p) => pickBySlug.get(p.slug) === f.outcome)
    : [];
  const venue = f.venue ?? summary?.info.venue ?? null;

  // Correct-score pot uses the 90-minute scoreline, same as knockout 1X2 scoring.
  const scoreMatch: Match = {
    id: f.id,
    kickoff_at: f.kickoff,
    home: f.home.label,
    away: f.away.label,
    group_label: null,
    stage: f.stage,
    home_goals: f.homeGoals90,
    away_goals: f.awayGoals90,
    status: f.status,
    outcome: f.outcome,
    result_source: null,
    provider_fixture_id: f.id,
    minute: f.minute,
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {f.status === "live" && <LiveRefresher />}
      <Link
        href="/eliminatorii"
        className="font-mono text-xs uppercase tracking-wider text-ink-dim hover:text-lime"
      >
        ← Tabloul eliminatoriilor
      </Link>

      {/* scoreboard */}
      <Panel className="relative mt-4 overflow-hidden">
        <div className="chalk-grid pointer-events-none absolute inset-0 opacity-30" />
        <div className="relative px-5 py-7 sm:px-8">
          <div className="mb-5 flex items-center justify-between gap-3">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-lime">
              {f.roundTitle}
            </span>
            <span
              className={cn(
                "flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider",
                f.status === "live" ? "text-red" : "text-ink-dim"
              )}
            >
              {f.status === "live" && <span className="h-1 w-1 animate-live bg-red" />}
              {f.status === "live"
                ? "Live"
                : `${formatDayLong(f.kickoff)} · ${formatTime(f.kickoff)}`}
            </span>
          </div>

          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-6">
            <TeamCol side={f.home} tone="home" />
            <span className="text-center">
              {finished ? (
                <span className="font-mono text-4xl font-black tabular sm:text-6xl">
                  {f.homeGoals90}
                  <span className="px-1 text-ink-faint">–</span>
                  {f.awayGoals90}
                </span>
              ) : (
                <span className="font-display text-2xl font-black uppercase tracking-tight text-ink-faint">
                  vs
                </span>
              )}
            </span>
            <TeamCol side={f.away} tone="away" />
          </div>

          {summary && summary.goals.length > 0 && (
            <GoalEvents goals={summary.goals} />
          )}

          {finished && f.outcome && (
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <OutcomeTag outcome={f.outcome} />
              <span className="font-mono text-xs uppercase tracking-wider text-ink-dim">
                rezultat la 90&apos; · {counts[f.outcome]} din {total} au prins
              </span>
            </div>
          )}

          {venue && (
            <p className="mt-5 text-center font-mono text-[11px] uppercase tracking-wider text-ink-faint">
              <span aria-hidden>📍</span> {venue}
            </p>
          )}

          {total > 0 && (
            <div className="mx-auto mt-5 max-w-md">
              <p className="mb-1.5 text-center font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                Cum a pariat lumea
              </p>
              <ConsensusBar counts={counts} total={total} outcome={finished ? f.outcome : null} />
            </div>
          )}
        </div>
      </Panel>

      {finished && (
        <div className="mt-4 border border-line bg-bg-2 px-4 py-3 clip-notch">
          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-lime">
            Cine a prins
          </p>
          {callers.length > 0 ? (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {callers.map((p) => (
                <Link
                  key={p.slug}
                  href={`/jucator/${p.slug}`}
                  className="border border-lime/40 bg-lime/[0.06] px-2 py-0.5 font-display text-sm font-bold uppercase tracking-tight text-lime transition-colors hover:border-lime"
                >
                  {p.name}
                </Link>
              ))}
            </div>
          ) : (
            <p className="mt-2 font-display text-base font-bold uppercase tracking-tight text-ink-dim">
              Nimeni n-a prins-o 😅
            </p>
          )}
        </div>
      )}

      {summary && (
        <MatchDetails
          home={f.home.label}
          away={f.away.label}
          goals={summary.goals}
          cards={summary.cards}
          subs={summary.subs}
          info={summary.info}
          stats={summary.stats}
          lineups={summary.lineups}
          form={summary.form}
        />
      )}

      {/* picks */}
      <SectionHeading className="mt-10" kicker="Pronosticuri" title="Cine ce a zis" />
      <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {[...humans, ...(ai ? [ai] : [])].map((p) => (
          <PickRow
            key={p.slug}
            player={p}
            pick={p.is_ai ? aiKoPick(f) : pickBySlug.get(p.slug) ?? null}
            outcome={finished ? f.outcome : null}
          />
        ))}
      </div>

      {f.bothReal && <MatchScoreBets match={scoreMatch} players={players} />}
    </div>
  );
}

function TeamCol({
  side,
  tone,
}: {
  side: KnockoutFixture["home"];
  tone: "home" | "away";
}) {
  const known = side.isReal && teamNameFromSlug(teamSlug(side.label));
  const body = (
    <>
      <Flag name={side.label} size="xl" className="shadow-hard sm:h-14 sm:w-[5.25rem]" />
      <span
        className={cn(
          "font-display text-base font-bold uppercase leading-[0.95] tracking-tight sm:text-2xl",
          tone === "home" ? "text-lime" : "text-amber"
        )}
      >
        {side.label}
      </span>
    </>
  );
  return known ? (
    <Link
      href={`/echipa/${teamSlug(side.label)}`}
      className="group flex min-w-0 flex-col items-center gap-2.5 text-center transition-opacity hover:opacity-80"
    >
      {body}
    </Link>
  ) : (
    <span className="flex min-w-0 flex-col items-center gap-2.5 text-center">{body}</span>
  );
}

function PickRow({
  player,
  pick,
  outcome,
}: {
  player: Player;
  pick: Pick | null;
  outcome: Pick | null;
}) {
  const correct = outcome !== null && pick !== null && pick === outcome;
  const wrong = outcome !== null && pick !== null && pick !== outcome;
  return (
    <Link
      href={`/jucator/${player.slug}`}
      className={cn(
        "flex items-center gap-3 border border-line bg-bg-2 px-3 py-2 transition-colors hover:border-lime",
        player.is_ai && "border-amber/40",
        correct && "border-lime/50",
        wrong && "opacity-45"
      )}
    >
      <span
        className={cn(
          "inline-grid h-7 w-7 shrink-0 place-items-center border font-mono text-sm font-bold tabular clip-chip",
          pick ? VOTE_PILL[pick] : "border-line-strong bg-transparent text-ink-faint"
        )}
      >
        {pick ?? "·"}
      </span>
      <span className="truncate font-display text-lg font-bold uppercase tracking-tight">
        {player.name}
      </span>
      {player.is_ai && (
        <span className="ml-auto font-mono text-[9px] font-bold uppercase tracking-wider text-amber">
          BOT
        </span>
      )}
    </Link>
  );
}
