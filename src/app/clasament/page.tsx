import type { Metadata } from "next";
import Link from "next/link";
import { getMatches, getPicks, getPlayers } from "@/lib/dal/data";
import {
  getKnockoutFixtures,
  knockoutStarted,
  activeRoundKey,
  roundsWithFixtures,
} from "@/lib/dal/knockout";
import { computeStandings, finishedMatches, standingsMovement } from "@/lib/dal/standings";
import {
  humanVsAi,
  pointsTimeline,
  projectedMovement,
  projectedStandings,
} from "@/lib/dal/insights";
import { ClasamentBoard } from "@/components/standings/clasament-board";
import { KnockoutRace } from "@/components/knockout/knockout-race";
import { PhaseSwitch } from "@/components/ui/phase-switch";
import { LiveRefresher } from "@/components/live/live-refresher";
import { Panel } from "@/components/ui/panel";

export const revalidate = 60;
export const metadata: Metadata = { title: "Clasament — CM 2026 × Ciucu" };

export default async function ClasamentPage() {
  const [players, matches, picks, fixtures] = await Promise.all([
    getPlayers(),
    getMatches(),
    getPicks(),
    getKnockoutFixtures(),
  ]);
  const koStarted = knockoutStarted(fixtures);
  const activeKey = activeRoundKey(fixtures);
  const koRounds = roundsWithFixtures(fixtures);
  const activeRound = koRounds.find((r) => r.key === activeKey) ?? null;
  const standings = computeStandings(players, matches, picks);
  const movement = standingsMovement(players, matches, picks);
  const sparks = new Map(
    players.map((p) => [p.slug, pointsTimeline(p.slug, matches, picks)])
  );
  const rows = standings.map((r) => ({
    ...r,
    delta: movement.get(r.player.slug),
    spark: sparks.get(r.player.slug) ?? [],
  }));
  const finishedCount = finishedMatches(matches).length;
  const vsAi = humanVsAi(standings);

  const hasLive = matches.some((m) => m.status === "live");
  const projected = hasLive
    ? (() => {
        const move = projectedMovement(players, matches, picks);
        return projectedStandings(players, matches, picks).map((r) => ({
          ...r,
          delta: move.get(r.player.slug),
          spark: sparks.get(r.player.slug) ?? [],
        }));
      })()
    : undefined;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      {hasLive && <LiveRefresher />}
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Cursa pentru 🦁
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
          Clasament
        </h1>
        <p className="mt-3 font-mono text-sm uppercase tracking-wider text-ink-dim">
          {koStarted
            ? `${activeRound ? activeRound.title : "Faza eliminatorie"} · cursă nouă pe rundă · 1 punct pentru fiecare 1/X/2 corect la 90 min`
            : `După ${finishedCount} meciuri din 72 · 1 punct pentru fiecare 1/X/2 corect`}
        </p>
        <Link
          href="/cap-la-cap"
          className="mt-4 inline-flex items-center gap-2 border border-line-strong bg-surface px-3.5 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors clip-chip hover:border-lime hover:text-lime"
        >
          Duel cap la cap <span aria-hidden>→</span>
        </Link>
      </header>

      <div className="mt-8">
        {koStarted && activeKey ? (
          <PhaseSwitch
            knockout={
              <KnockoutRace
                players={players}
                fixtures={fixtures}
                rounds={koRounds}
                activeKey={activeKey}
              />
            }
            group={<ClasamentBoard rows={rows} projected={projected} />}
          />
        ) : (
          <ClasamentBoard rows={rows} projected={projected} />
        )}
      </div>

      {/* legend */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Legend emoji="🦁" title="Liderul" text="Cel mai mare punctaj. Regele junglei." />
        <Legend emoji="🐔" title="Plutonul" text="Toți cei dintre lider și ultimul." />
        <Legend emoji="🐧" title="Râma" text="Cel mai mic punctaj. Curaj!" />
      </div>

      {vsAi && (
        <Panel className="mt-6 flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.24em] text-amber">
              Om vs. Mașină · grupe
            </p>
            <p className="font-display text-2xl font-bold uppercase tracking-tight">
              AI-ul stă pe locul {vsAi.ai.rank} cu {vsAi.ai.points} p
            </p>
          </div>
          <p className="font-mono text-sm uppercase tracking-wider text-ink-dim">
            {vsAi.above} îl bat · {vsAi.tied} la egalitate · {vsAi.below} sub el
          </p>
        </Panel>
      )}
    </div>
  );
}

function Legend({ emoji, title, text }: { emoji: string; title: string; text: string }) {
  return (
    <div className="border border-line bg-surface p-4">
      <p className="font-display text-xl font-bold uppercase tracking-tight">
        <span className="mr-2" aria-hidden>
          {emoji}
        </span>
        {title}
      </p>
      <p className="mt-1 font-sans text-sm text-ink-dim">{text}</p>
    </div>
  );
}
