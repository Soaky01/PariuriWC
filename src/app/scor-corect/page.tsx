import type { Metadata } from "next";
import { getMatches, getPlayers } from "@/lib/dal/data";
import { getKnockoutFixtures, knockoutFixtureToMatch } from "@/lib/dal/knockout";
import { ScoreBetsBoard } from "@/components/score/score-bets-board";
import { LiveRefresher } from "@/components/live/live-refresher";

export const revalidate = 60;
export const metadata: Metadata = { title: "Scor corect — CM 2026 × Ciucu" };

export default async function ScorCorectPage() {
  const [groupMatches, players, fixtures] = await Promise.all([
    getMatches(),
    getPlayers(),
    getKnockoutFixtures(),
  ]);
  // Knockout ties (both teams known) become bettable too, adapted to Match shape.
  const koMatches = fixtures.filter((f) => f.bothReal).map(knockoutFixtureToMatch);
  const matches = [...groupMatches, ...koMatches];
  const hasLive = matches.some((m) => m.status === "live");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {hasLive && <LiveRefresher />}
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Pariuri pe scor exact
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
          Scor corect
        </h1>
        <p className="mt-3 font-mono text-sm uppercase tracking-wider text-ink-dim">
          Miză egală pe meci · cine nimerește scorul exact ia tot potul
        </p>
      </header>

      <div className="mt-8">
        <ScoreBetsBoard matches={matches} players={players} />
      </div>
    </div>
  );
}
