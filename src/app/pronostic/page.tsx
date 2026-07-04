import type { Metadata } from "next";
import Link from "next/link";
import { getPlayers } from "@/lib/dal/data";
import {
  getKnockoutFixtures,
  activeRoundKey,
  roundFixtures,
  roundsWithFixtures,
} from "@/lib/dal/knockout";
import { KnockoutBoard } from "@/components/knockout/knockout-board";
import { KnockoutRace } from "@/components/knockout/knockout-race";
import { LiveRefresher } from "@/components/live/live-refresher";
import { SectionHeading } from "@/components/ui/panel";
import { KO_BETTING_OPEN } from "@/lib/features";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Pronostic eliminatorii — CM 2026 × Ciucu",
};

export default async function PronosticPage() {
  const [players, fixtures] = await Promise.all([
    getPlayers(),
    getKnockoutFixtures(),
  ]);

  const activeKey = activeRoundKey(fixtures);
  const rounds = roundsWithFixtures(fixtures);
  const active = rounds.find((r) => r.key === activeKey) ?? null;
  const roundFx = activeKey ? roundFixtures(fixtures, activeKey) : [];
  const hasLive = roundFx.some((f) => f.status === "live");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {hasLive && <LiveRefresher />}
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Drumul spre trofeu
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
          {active ? active.title : "Pronostic"}
        </h1>
        <p className="mt-3 font-mono text-sm uppercase tracking-wider text-ink-dim">
          {!KO_BETTING_OPEN
            ? "Pariurile s-au închis — meciurile au început. Vezi clasamentul mai jos."
            : active
              ? `Alege cine ești și pune 1 / X / 2 la 90 de minute · 1 punct pentru fiecare rezultat corect · cursă nouă pe ${active.title.toLowerCase()}`
              : "Alege cine ești și pune 1 / X / 2 la 90 de minute · 1 punct pentru fiecare rezultat corect"}
        </p>
        <Link
          href="/eliminatorii"
          className="mt-4 inline-flex items-center gap-2 border border-line-strong bg-surface px-3.5 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors clip-chip hover:border-lime hover:text-lime"
        >
          Vezi tabloul complet <span aria-hidden>→</span>
        </Link>
      </header>

      <div className="mt-8">
        {!KO_BETTING_OPEN ? (
          <p className="border border-line-strong bg-surface px-4 py-5 text-center font-mono text-sm uppercase tracking-wider text-ink-dim clip-notch">
            🔒 Pariurile la 1 / X / 2 sunt închise. Meciurile au început.
          </p>
        ) : activeKey ? (
          <KnockoutBoard players={players} fixtures={roundFx} />
        ) : (
          <p className="font-mono text-sm text-ink-faint">
            Faza eliminatorie n-a început încă. Revino după ce se decid grupele.
          </p>
        )}
      </div>

      {activeKey && (
        <section className="mt-12">
          <SectionHeading kicker="Cursa pentru 🦁" title="Clasament pe rundă" />
          <div className="mt-5">
            <KnockoutRace
              players={players}
              fixtures={fixtures}
              rounds={rounds}
              activeKey={activeKey}
            />
          </div>
        </section>
      )}
    </div>
  );
}
