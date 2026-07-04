import type { Metadata } from "next";
import { getMatches, getPlayers } from "@/lib/dal/data";
import { PronosticBoard } from "@/components/pronostic/pronostic-board";
import { LiveRefresher } from "@/components/live/live-refresher";

export const revalidate = 60;
export const metadata: Metadata = { title: "Pariuri — CM 2026 × Ciucu" };

export default async function PronosticPage() {
  const [matches, players] = await Promise.all([getMatches(), getPlayers()]);
  const optimi = matches
    .filter((m) => m.stage === "r16")
    .sort((a, b) => ((a.kickoff_at ?? "") < (b.kickoff_at ?? "") ? -1 : 1));
  const hasLive = optimi.some((m) => m.status === "live");

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      {hasLive && <LiveRefresher />}
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Pronostic · optimi
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
          Pariuri
        </h1>
        <p className="mt-3 font-mono text-sm uppercase tracking-wider text-ink-dim">
          Pune 1 / X / 2 la fiecare meci din optimi · intră în clasament
        </p>
      </header>

      <div className="mt-8">
        {optimi.length === 0 ? (
          <p className="font-mono text-sm text-ink-faint">Niciun meci din optimi încă.</p>
        ) : (
          <PronosticBoard matches={optimi} players={players} />
        )}
      </div>
    </div>
  );
}
