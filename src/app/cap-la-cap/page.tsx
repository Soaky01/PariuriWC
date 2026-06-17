import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { getMatches, getPicks, getPlayers } from "@/lib/dal/data";
import { computeStandings } from "@/lib/dal/standings";
import { headToHead } from "@/lib/dal/insights";
import { H2HSelectors } from "@/components/standings/h2h-selectors";
import { PlayerChip } from "@/components/ui/player-chip";
import { PickPill } from "@/components/ui/pick";
import { flag } from "@/lib/utils/teams";
import { formatDay } from "@/lib/utils/format";
import type { Player } from "@/lib/types";

export const revalidate = 60;
export const metadata: Metadata = { title: "Cap la cap — CM 2026 × Ciucu" };

export default async function H2HPage({
  searchParams,
}: {
  searchParams: Promise<{ a?: string; b?: string }>;
}) {
  const { a: aQ, b: bQ } = await searchParams;
  const [players, matches, picks] = await Promise.all([
    getPlayers(),
    getMatches(),
    getPicks(),
  ]);
  const standings = computeStandings(players, matches, picks);
  const order = standings.map((s) => s.player);

  const aSlug = order.find((p) => p.slug === aQ)?.slug ?? order[0]?.slug;
  const bSlug =
    order.find((p) => p.slug === bQ && p.slug !== aSlug)?.slug ??
    order.find((p) => p.slug !== aSlug)?.slug;

  const a = players.find((p) => p.slug === aSlug)!;
  const b = players.find((p) => p.slug === bSlug)!;
  const h2h = headToHead(a.slug, b.slug, matches, picks);
  const disagreements = h2h.rows.filter((r) => r.a !== r.b);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/clasament"
        className="font-mono text-xs uppercase tracking-wider text-ink-dim hover:text-lime"
      >
        ← Clasament
      </Link>

      <header className="mt-4 border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Duel direct
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
          Cap la cap
        </h1>
      </header>

      <div className="mt-6">
        <H2HSelectors players={order} a={a.slug} b={b.slug} />
      </div>

      {/* tale of the tape */}
      <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-stretch gap-3">
        <PlayerCard player={a} tone="home" />
        <div className="flex items-center font-display text-2xl font-black text-ink-faint">
          VS
        </div>
        <PlayerCard player={b} tone="away" />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <Tale a={h2h.aPoints} b={h2h.bPoints} label="puncte (total)" />
        <Tale a={h2h.aWins} b={h2h.bWins} label="dueluri câștigate" />
        <Tale a={h2h.agreed} b={h2h.agreed} label="la fel" single />
      </div>

      {/* disagreements */}
      <p className="mt-10 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ink-dim">
        Unde s-au contrazis · {disagreements.length} meciuri
      </p>
      {disagreements.length === 0 ? (
        <p className="mt-4 font-mono text-sm text-ink-faint">
          Au pariat la fel peste tot până acum.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-line border border-line-strong bg-surface clip-notch">
          {disagreements.map(({ match, a: pa, b: pb, aRight, bRight }) => (
            <Link
              key={match.id}
              href={`/meci/${match.id}`}
              className="flex items-center gap-2 px-3 py-2.5 transition-colors hover:bg-surface-2 sm:px-4"
            >
              <PickPill
                pick={pa}
                state={aRight ? "correct" : "wrong"}
                size="sm"
                className="shrink-0"
              />
              <span className="flex min-w-0 flex-1 items-center justify-center gap-1.5 text-center font-display text-sm font-bold uppercase tracking-tight sm:text-base">
                <span aria-hidden>{flag(match.home)}</span>
                <span className="truncate">{match.home}</span>
                <span className="px-1 font-mono text-ink-faint">
                  {match.home_goals}-{match.away_goals}
                </span>
                <span className="truncate text-ink-dim">{match.away}</span>
                <span aria-hidden>{flag(match.away)}</span>
              </span>
              <PickPill
                pick={pb}
                state={bRight ? "correct" : "wrong"}
                size="sm"
                className="shrink-0"
              />
            </Link>
          ))}
        </div>
      )}
      <p className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider">
        <span className="text-lime">{a.name}</span>
        <span className="text-ink-faint">{formatDay(disagreements[0]?.match.kickoff_at) || ""}</span>
        <span className="text-amber">{b.name}</span>
      </p>
    </div>
  );
}

function PlayerCard({ player, tone }: { player: Player; tone: "home" | "away" }) {
  return (
    <Link
      href={`/jucator/${player.slug}`}
      className="flex flex-col items-center gap-2 border border-line bg-surface p-4 text-center transition-colors clip-notch hover:border-lime"
    >
      <PlayerChip player={player} size="lg" />
      <span
        className={cn(
          "font-display text-xl font-black uppercase leading-none tracking-tight",
          tone === "home" ? "text-lime" : "text-amber"
        )}
      >
        {player.name}
      </span>
    </Link>
  );
}

function Tale({ a, b, label, single }: { a: number; b: number; label: string; single?: boolean }) {
  const aWin = !single && a > b;
  const bWin = !single && b > a;
  return (
    <div className="border border-line bg-bg-2 p-3 text-center">
      {single ? (
        <p className="font-mono text-2xl font-bold tabular text-ink">{a}</p>
      ) : (
        <p className="flex items-baseline justify-center gap-1 font-mono text-2xl font-bold tabular">
          <span className={aWin ? "text-lime" : "text-ink-dim"}>{a}</span>
          <span className="text-xs text-ink-faint">·</span>
          <span className={bWin ? "text-amber" : "text-ink-dim"}>{b}</span>
        </p>
      )}
      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
        {label}
      </p>
    </div>
  );
}
