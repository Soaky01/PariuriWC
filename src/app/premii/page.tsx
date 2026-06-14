import type { Metadata } from "next";
import Link from "next/link";
import { getMatches, getPicks, getPlayers } from "@/lib/dal/data";
import { computeStandings, finishedMatches } from "@/lib/dal/standings";
import { awards, brainCalls } from "@/lib/dal/insights";
import { PlayerChip } from "@/components/ui/player-chip";
import { SectionHeading } from "@/components/ui/panel";
import { flag } from "@/lib/utils/teams";

export const revalidate = 60;
export const metadata: Metadata = { title: "Premii — CM 2026 × Ciucu" };

export default async function PremiiPage() {
  const [players, matches, picks] = await Promise.all([
    getPlayers(),
    getMatches(),
    getPicks(),
  ]);
  const standings = computeStandings(players, matches, picks);
  const list = awards(players, matches, picks, standings);
  const upsets = brainCalls(matches, picks, 5);
  const finishedCount = finishedMatches(matches).length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Tabela de onoare
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
          Premii
        </h1>
        <p className="mt-3 font-mono text-sm uppercase tracking-wider text-ink-dim">
          Superlative după {finishedCount} meciuri
        </p>
      </header>

      {finishedCount === 0 ? (
        <p className="mt-10 font-mono text-sm text-ink-faint">
          Premiile apar după primele meciuri jucate.
        </p>
      ) : (
        <>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {list.map((a) => (
              <Link
                key={a.key}
                href={a.player ? `/jucator/${a.player.slug}` : "#"}
                className="flex items-center gap-4 border border-line-strong bg-surface p-4 transition-colors clip-notch hover:border-lime"
              >
                <span className="text-3xl" aria-hidden>
                  {a.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink-faint">
                    {a.title}
                  </p>
                  <p className="flex items-center gap-2 font-display text-2xl font-black uppercase leading-tight tracking-tight">
                    {a.player && <PlayerChip player={a.player} size="sm" />}
                    <span className="truncate">{a.player?.name ?? "—"}</span>
                  </p>
                  <p className="font-mono text-xs uppercase tracking-wider text-lime">
                    {a.detail}
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {upsets.length > 0 && (
            <>
              <SectionHeading
                className="mt-12"
                kicker="Surprize"
                title="Cele mai tari ponturi"
              />
              <div className="mt-5 space-y-2">
                {upsets.map((c) => (
                  <Link
                    key={c.match.id}
                    href={`/meci/${c.match.id}`}
                    className="flex items-center justify-between gap-3 border border-line bg-surface px-4 py-3 transition-colors hover:border-lime"
                  >
                    <span className="flex min-w-0 items-center gap-2 font-display text-lg font-bold uppercase tracking-tight">
                      <span aria-hidden>{flag(c.match.home)}</span>
                      <span className="truncate">
                        {c.match.home} {c.match.home_goals}-{c.match.away_goals}{" "}
                        {c.match.away}
                      </span>
                      <span aria-hidden>{flag(c.match.away)}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs uppercase tracking-wider text-lime">
                      doar {c.correctCount}/{c.totalPicks}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
