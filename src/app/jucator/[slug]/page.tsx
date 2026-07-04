import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { getChampions, getMatches, getPicks, getPlayers } from "@/lib/dal/data";
import {
  getKnockoutFixtures,
  getKoPicks,
  knockoutStarted,
  activeRoundKey,
  roundFixtures,
  roundsWithFixtures,
  koTimeline,
  type KoTimelineRow,
} from "@/lib/dal/knockout";
import { computeStandings, TIER_META } from "@/lib/dal/standings";
import { PhaseSwitch } from "@/components/ui/phase-switch";
import { RoundTabs } from "@/components/knockout/round-tabs";
import {
  contrarianScore,
  nemesis,
  pickBias,
  playerBySlug,
  playerTimeline,
  pointsTimeline,
} from "@/lib/dal/insights";
import { Panel, SectionHeading } from "@/components/ui/panel";
import { PickPill } from "@/components/ui/pick";
import { PlayerChip } from "@/components/ui/player-chip";
import { Sparkline } from "@/components/ui/sparkline";
import { CountUp } from "@/components/ui/count-up";
import { Flag } from "@/components/ui/flag";
import type { Match, Pick } from "@/lib/types";
import { formatDay, formatTime, percent } from "@/lib/utils/format";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const player = playerBySlug(await getPlayers(), slug);
  return { title: player ? `${player.name} — CM 2026 × Ciucu` : "Jucător" };
}

export async function generateStaticParams() {
  const players = await getPlayers();
  return players.map((p) => ({ slug: p.slug }));
}

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [players, matches, picks, champions, fixtures, koPicks] = await Promise.all([
    getPlayers(),
    getMatches(),
    getPicks(),
    getChampions(),
    getKnockoutFixtures(),
    getKoPicks(),
  ]);
  const player = playerBySlug(players, slug);
  if (!player) notFound();

  const koStarted = knockoutStarted(fixtures);
  const koRounds = roundsWithFixtures(fixtures);
  const koActiveKey =
    activeRoundKey(fixtures) ?? koRounds[koRounds.length - 1]?.key ?? "";
  // One history panel per round — each round is its own race, and every round
  // (16-imi, optimi, …) stays viewable behind the switcher.
  const koPanels: Record<string, React.ReactNode> = {};
  for (const r of koRounds) {
    const rows = koTimeline(player, roundFixtures(fixtures, r.key), koPicks);
    koPanels[r.key] = (
      <KoHistory
        rows={rows}
        points={rows.filter((x) => x.correct === true).length}
        made={rows.filter((x) => x.pick !== null).length}
        played={
          rows.filter(
            (x) => x.fixture.status === "finished" && x.fixture.outcome !== null
          ).length
        }
        roundTitle={r.title}
      />
    );
  }

  const standings = computeStandings(players, matches, picks);
  const me = standings.find((s) => s.player.slug === slug)!;
  const ai = standings.find((s) => s.player.is_ai);
  const tier = TIER_META[me.tier];
  const contrarian = contrarianScore(slug, matches, picks);
  const timeline = playerTimeline(slug, matches, picks);
  const vsAiDiff = ai && !player.is_ai ? me.points - ai.points : null;
  const champion = champions.find((c) => c.player_slug === slug)?.team ?? null;
  const nem = nemesis(slug, players, matches, picks);
  const bias = pickBias(slug, picks);
  const spark = pointsTimeline(slug, matches, picks);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/clasament"
        className="font-mono text-xs uppercase tracking-wider text-ink-dim hover:text-lime"
      >
        ← Clasament
      </Link>

      {/* hero */}
      <Panel className="relative mt-4 overflow-hidden p-6 sm:p-8">
        <div className="chalk-grid pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-3">
            <PlayerChip player={player} size="lg" />
            <span className="text-4xl" aria-hidden>
              {tier.emoji}
            </span>
            <h1 className="font-display text-5xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
              {player.name}
            </h1>
            {player.is_ai && (
              <span className="border border-amber/50 px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-amber">
                Robot
              </span>
            )}
          </div>
          <p className="mt-2 font-mono text-sm uppercase tracking-wider text-ink-dim">
            Locul {me.rank} ·{" "}
            <span style={{ color: tier.color }}>{tier.label}</span>
          </p>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <BigStat value={<CountUp value={me.points} />} label="puncte" accent />
            <BigStat value={me.played ? percent(me.accuracy) : "—"} label="acuratețe" />
            <BigStat value={me.bestStreak} label="cea mai bună serie" />
            <BigStat value={contrarian} label="ponturi contrarianiste" />
          </div>

          {spark.length > 1 && (
            <div className="mt-6 border-t border-line pt-4">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                Evoluția punctelor
              </p>
              <Sparkline data={spark} className="h-12 w-full" />
            </div>
          )}

          {(champion || vsAiDiff !== null) && (
            <div className="mt-6 space-y-2 border-t border-line pt-4 font-sans text-base text-ink-dim">
              {champion && (
                <p>
                  Mizează la titlu pe{" "}
                  <span className="font-bold text-ink">{champion}</span>{" "}
                  <Flag name={champion} size="xs" className="ml-0.5 inline-block align-[-2px]" />
                </p>
              )}
              {vsAiDiff !== null && (
                <p>
                  Față de AI:{" "}
                  {vsAiDiff > 0 ? (
                    <span className="font-mono font-bold text-lime">
                      +{vsAiDiff} — îl bați 🦁
                    </span>
                  ) : vsAiDiff < 0 ? (
                    <span className="font-mono font-bold text-red">
                      {vsAiDiff} — robotul e în față
                    </span>
                  ) : (
                    <span className="font-mono font-bold text-amber">la egalitate</span>
                  )}
                </p>
              )}
            </div>
          )}
        </div>
      </Panel>

      {/* style & rivalry */}
      {(bias.total > 0 || nem) && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {bias.total > 0 && (
            <div className="border border-line bg-surface p-5 clip-notch">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ink-dim">
                Cum votează
              </p>
              <div className="mt-4 space-y-2.5">
                <BiasBar label="1 · Gazde" value={bias.counts["1"]} total={bias.total} tone="text-lime" bar="bg-lime" />
                <BiasBar label="X · Egal" value={bias.counts.X} total={bias.total} tone="text-ink-dim" bar="bg-ink-dim" />
                <BiasBar label="2 · Oaspeți" value={bias.counts["2"]} total={bias.total} tone="text-amber" bar="bg-amber" />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-4">
            {nem && (
              <Link
                href={`/jucator/${nem.player.slug}`}
                className="group block border border-line bg-surface p-5 transition-colors clip-notch hover:border-amber"
              >
                <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-amber">
                  Nemesis 😤
                </p>
                <p className="mt-2 font-display text-2xl font-black uppercase leading-none tracking-tight group-hover:text-amber">
                  {nem.player.name}
                </p>
                <p className="mt-1 font-sans text-sm text-ink-dim">
                  Te-a depășit de {nem.edge}{" "}
                  {nem.edge === 1 ? "ori" : "ori"} la meciuri unde tu ai ratat.
                </p>
              </Link>
            )}
            <Link
              href={`/cap-la-cap?a=${slug}`}
              className="flex items-center justify-between border border-line-strong bg-bg-2 px-5 py-4 font-display text-lg font-bold uppercase tracking-tight transition-colors clip-notch hover:border-lime hover:text-lime"
            >
              Compară cap la cap
              <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      )}

      {/* timeline: knockout (new) by default, group (old) one tab away */}
      <SectionHeading className="mt-10" kicker="Istoric" title="Toate pronosticurile" />
      <div className="mt-5">
        {koStarted ? (
          <PhaseSwitch
            knockout={
              <RoundTabs
                rounds={koRounds}
                activeKey={koActiveKey}
                panels={koPanels}
              />
            }
            group={<GroupHistory timeline={timeline} />}
          />
        ) : (
          <GroupHistory timeline={timeline} />
        )}
      </div>
    </div>
  );
}

function GroupHistory({
  timeline,
}: {
  timeline: { match: Match; pick: Pick | null; correct: boolean | null }[];
}) {
  return (
    <div className="divide-y divide-line border border-line-strong bg-surface clip-notch">
      {timeline.map(({ match, pick, correct }) => {
        const state =
          correct === null ? (pick ? "neutral" : "pending") : correct ? "correct" : "wrong";
        return (
          <Link
            key={match.id}
            href={`/meci/${match.id}`}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-surface-2 sm:px-4",
              correct === true && "bg-lime/[0.05]"
            )}
          >
            <span className="hidden w-24 shrink-0 font-mono text-[11px] uppercase tracking-wider text-ink-faint sm:block">
              {formatDay(match.kickoff_at)}
              <br />
              {formatTime(match.kickoff_at)}
            </span>
            <span className="flex min-w-0 flex-1 items-center gap-2 font-display text-lg font-bold uppercase tracking-tight">
              <Flag name={match.home} size="xs" />
              <span className="truncate">{match.home}</span>
              <span className="px-1 font-mono text-sm text-ink-faint">
                {match.status === "finished"
                  ? `${match.home_goals}-${match.away_goals}`
                  : "v"}
              </span>
              <span className="truncate text-ink-dim">{match.away}</span>
              <Flag name={match.away} size="xs" />
            </span>
            <PickPill pick={pick} state={state} size="sm" />
          </Link>
        );
      })}
    </div>
  );
}

function KoHistory({
  rows,
  points,
  made,
  played,
  roundTitle,
}: {
  rows: KoTimelineRow[];
  points: number;
  made: number;
  played: number;
  roundTitle: string;
}) {
  if (rows.length === 0) {
    return (
      <p className="border border-line bg-bg-2 px-4 py-5 text-center font-mono text-sm text-ink-faint clip-notch">
        Runda curentă n-a început încă.
      </p>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 border border-line bg-bg-2 px-4 py-3 clip-notch">
        <Stat value={points} label={`puncte ${roundTitle.toLowerCase()}`} accent />
        <Stat value={`${points}/${played}`} label="corecte / jucate" />
        <Stat value={made} label="pronosticuri puse" />
      </div>
      <div className="divide-y divide-line border border-line-strong bg-surface clip-notch">
        {rows.map(({ fixture: f, pick, correct }) => {
          const state =
            correct === null ? (pick ? "neutral" : "pending") : correct ? "correct" : "wrong";
          return (
            <Link
              key={f.id}
              href={`/eliminatorii/${f.id}`}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 transition-colors hover:bg-surface-2 sm:px-4",
                correct === true && "bg-lime/[0.05]"
              )}
            >
              <span className="hidden w-24 shrink-0 font-mono text-[10px] uppercase tracking-wider text-ink-faint sm:block">
                {f.roundTitle}
                <br />
                {formatDay(f.kickoff)}
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-2 font-display text-lg font-bold uppercase tracking-tight">
                <Flag name={f.home.label} size="xs" />
                <span className="truncate">{f.home.label}</span>
                <span className="px-1 font-mono text-sm text-ink-faint">
                  {f.status === "finished" ? `${f.homeGoals90}-${f.awayGoals90}` : "v"}
                </span>
                <span className="truncate text-ink-dim">{f.away.label}</span>
                <Flag name={f.away.label} size="xs" />
              </span>
              <PickPill pick={pick} state={state} size="sm" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Stat({
  value,
  label,
  accent,
}: {
  value: React.ReactNode;
  label: string;
  accent?: boolean;
}) {
  return (
    <div>
      <p
        className={cn(
          "font-mono text-2xl font-bold leading-none tabular",
          accent ? "text-lime" : "text-ink"
        )}
      >
        {value}
      </p>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
        {label}
      </p>
    </div>
  );
}

function BigStat({
  value,
  label,
  accent,
}: {
  value: React.ReactNode;
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="border border-line bg-bg-2 p-3">
      <p
        className={cn(
          "font-mono text-3xl font-bold leading-none tabular sm:text-4xl",
          accent ? "text-lime" : "text-ink"
        )}
      >
        {value}
      </p>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
        {label}
      </p>
    </div>
  );
}

function BiasBar({
  label,
  value,
  total,
  tone,
  bar,
}: {
  label: string;
  value: number;
  total: number;
  tone: string;
  bar: string;
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between">
        <span className={cn("font-mono text-[11px] uppercase tracking-wider", tone)}>
          {label}
        </span>
        <span className="font-mono text-xs tabular-nums text-ink-dim">{pct}%</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden bg-bg">
        <div className={cn("h-full", bar)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
