import type { Metadata } from "next";
import Link from "next/link";
import { getPlayers } from "@/lib/dal/data";
import { getKnockoutFixtures } from "@/lib/dal/knockout";
import { KnockoutBoard } from "@/components/knockout/knockout-board";
import { KnockoutStandings } from "@/components/knockout/knockout-standings";
import { LiveRefresher } from "@/components/live/live-refresher";
import { SectionHeading } from "@/components/ui/panel";

export const revalidate = 60;
export const metadata: Metadata = {
  title: "Pronostic eliminatorii — CM 2026 × Ciucu",
};

export default async function PronosticPage() {
  const [players, fixtures] = await Promise.all([
    getPlayers(),
    getKnockoutFixtures(),
  ]);
  const hasLive = fixtures.some((f) => f.status === "live");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {hasLive && <LiveRefresher />}
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Drumul spre trofeu
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
          Pronostic
        </h1>
        <p className="mt-3 font-mono text-sm uppercase tracking-wider text-ink-dim">
          Alege cine ești și pune 1 / X / 2 la 90 de minute · 1 punct pentru fiecare
          rezultat corect
        </p>
        <Link
          href="/eliminatorii"
          className="mt-4 inline-flex items-center gap-2 border border-line-strong bg-surface px-3.5 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors clip-chip hover:border-lime hover:text-lime"
        >
          Vezi tabloul complet <span aria-hidden>→</span>
        </Link>
      </header>

      <div className="mt-8">
        <KnockoutBoard players={players} fixtures={fixtures} />
      </div>

      <section className="mt-12">
        <SectionHeading kicker="Cursa pentru 🦁" title="Clasament eliminatorii" />
        <div className="mt-5">
          <KnockoutStandings players={players} fixtures={fixtures} />
        </div>
      </section>
    </div>
  );
}
