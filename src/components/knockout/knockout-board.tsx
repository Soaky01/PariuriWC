"use client";

import { useMemo } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { KoPickRow, Pick, Player } from "@/lib/types";
import type { KnockoutFixture } from "@/lib/providers/espn-knockout";
import { koPicksShared } from "@/lib/ko-picks";
import { useKoPicks, isKoLocked } from "@/components/knockout/use-ko-picks";
import { PlayerChip } from "@/components/ui/player-chip";
import { ConsensusBar } from "@/components/ui/consensus-bar";
import { Flag } from "@/components/ui/flag";
import { teamAbbr, teamNameFromSlug, teamSlug } from "@/lib/utils/teams";
import { formatDay, formatTime, relativeDay } from "@/lib/utils/format";

const PICKS: Pick[] = ["1", "X", "2"];

/** The AI player's pick — the bookmaker favorite, home as fallback. */
function aiPick(f: KnockoutFixture): Pick {
  return f.favorite ?? "1";
}

/** Decimal odds in Romanian format ("1,71"). */
function fmtCote(n: number): string {
  return n.toFixed(2).replace(".", ",");
}

export function KnockoutBoard({
  players,
  fixtures,
}: {
  players: Player[];
  fixtures: KnockoutFixture[];
}) {
  const humans = useMemo(() => players.filter((p) => !p.is_ai), [players]);
  const { me, setMe: chooseMe, picks, myPicks, loaded, busyId, error, cast } = useKoPicks();

  // Only real-team fixtures are pickable; the page passes just the active
  // round's, soonest first.
  const real = useMemo(() => fixtures.filter((f) => f.bothReal), [fixtures]);

  const humanPicksByMatch = useMemo(() => {
    const humanSlugs = new Set(humans.map((h) => h.slug));
    const map = new Map<number, KoPickRow[]>();
    for (const p of picks) {
      if (!humanSlugs.has(p.player_slug)) continue;
      if (!map.has(p.match_id)) map.set(p.match_id, []);
      map.get(p.match_id)!.push(p);
    }
    return map;
  }, [picks, humans]);

  const myCount = useMemo(
    () => real.filter((f) => myPicks.has(f.id)).length,
    [real, myPicks]
  );

  return (
    <div className="space-y-8">
      {!koPicksShared && (
        <p className="border border-amber/40 bg-amber/[0.07] px-4 py-3 font-mono text-xs uppercase tracking-wider text-amber clip-chip">
          ⚠ Pronosticurile se salvează doar pe acest dispozitiv. Conectează Supabase
          ca să le vadă toți.
        </p>
      )}
      {error && (
        <p className="border border-red/50 bg-red/[0.08] px-4 py-3 font-mono text-xs uppercase tracking-wider text-red clip-chip">
          ⚠ {error}
        </p>
      )}

      {/* identity */}
      <section className="border border-line-strong bg-surface p-5 clip-notch">
        <p className="mb-3 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-lime">
          Cine ești?
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <span className="relative block">
            <select
              value={me}
              onChange={(e) => chooseMe(e.target.value)}
              className="appearance-none border border-line-strong bg-bg-2 py-2.5 pl-3 pr-9 font-display text-lg font-bold uppercase tracking-tight text-ink transition-colors clip-chip focus:border-lime"
            >
              <option value="">— alege —</option>
              {humans.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
            <span
              className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-ink-faint"
              aria-hidden
            >
              ▾
            </span>
          </span>
          {me && (
            <span className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-ink-dim">
              <PlayerChip
                player={humans.find((h) => h.slug === me)!}
                size="sm"
              />
              {myCount} pronostic{myCount === 1 ? "" : "uri"} puse
            </span>
          )}
        </div>
        {!me && (
          <p className="mt-3 font-mono text-xs uppercase tracking-wider text-ink-faint">
            Alege-ți numele ca să poți pune pronosticuri.
          </p>
        )}
      </section>

      {/* cote legend */}
      <p className="flex items-center gap-2 border border-red/40 bg-red/[0.06] px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-red clip-chip">
        <span className="font-bold tabular">SUPERBET</span>
        <span className="text-ink-dim">
          Cifrele roșii sunt cotele Superbet (rezultat final, 90 min) — orientative.
        </span>
      </p>

      {real.length === 0 ? (
        <p className="font-mono text-sm text-ink-faint">
          Echipele din runda curentă încă nu sunt cunoscute. Revino după ce se
          decide runda precedentă.
        </p>
      ) : (
        <div className="space-y-4">
          {real.map((f) => (
            <FixturePickCard
              key={f.id}
              fixture={f}
              me={me}
              myPick={myPicks.get(f.id) ?? null}
              humanPicks={humanPicksByMatch.get(f.id) ?? []}
              players={players}
              busy={busyId === f.id}
              loaded={loaded}
              onCast={(pick) => cast(f.id, !isKoLocked(f), pick)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function TeamLine({
  name,
  goals,
  win,
  dim,
}: {
  name: string;
  goals: number | null;
  win: boolean;
  dim: boolean;
}) {
  const known = teamNameFromSlug(teamSlug(name));
  const inner = (
    <>
      <Flag name={name} size="sm" />
      <span
        className={cn(
          "truncate font-display text-base font-bold uppercase tracking-tight",
          dim ? "text-ink-dim" : "text-ink"
        )}
      >
        {name}
      </span>
      {goals !== null && (
        <span
          className={cn(
            "ml-auto font-mono text-lg font-bold tabular",
            win ? "text-lime" : "text-ink-dim"
          )}
        >
          {goals}
        </span>
      )}
    </>
  );
  return known ? (
    <Link
      href={`/echipa/${teamSlug(name)}`}
      className="flex min-w-0 items-center gap-2 transition-colors hover:text-lime"
    >
      {inner}
    </Link>
  ) : (
    <span className="flex min-w-0 items-center gap-2">{inner}</span>
  );
}

function FixturePickCard({
  fixture: f,
  me,
  myPick,
  humanPicks,
  players,
  busy,
  loaded,
  onCast,
}: {
  fixture: KnockoutFixture;
  me: string;
  myPick: Pick | null;
  humanPicks: KoPickRow[];
  players: Player[];
  busy: boolean;
  loaded: boolean;
  onCast: (pick: Pick) => void;
}) {
  const open = !isKoLocked(f); // betting closes at kickoff
  const live = f.status === "live";
  const done = f.status === "finished";
  const ai = aiPick(f);

  const counts: Record<Pick, number> = { "1": 0, X: 0, "2": 0 };
  for (const p of humanPicks) counts[p.pick]++;
  const total = humanPicks.length;

  const aiPlayer = players.find((p) => p.is_ai);
  const myHit = done && myPick !== null ? myPick === f.outcome : null;

  const labelFor = (pick: Pick) =>
    pick === "1" ? teamAbbr(f.home.label) : pick === "2" ? teamAbbr(f.away.label) : "Egal";

  return (
    <div
      className={cn(
        "border bg-surface clip-notch",
        live ? "border-red" : "border-line-strong"
      )}
    >
      {/* header: round + time */}
      <div className="flex items-center justify-between border-b border-line bg-bg-2 px-4 py-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink-dim">
          {f.roundTitle}
        </span>
        <span
          className={cn(
            "flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider",
            live ? "text-red" : "text-ink-faint"
          )}
        >
          {live && <span className="h-1 w-1 animate-live bg-red" />}
          {live
            ? "Live"
            : `${relativeDay(f.kickoff) ?? formatDay(f.kickoff)} · ${formatTime(f.kickoff)}`}
        </span>
      </div>

      {/* teams */}
      <div className="grid gap-1.5 px-4 py-3">
        <TeamLine
          name={f.home.label}
          goals={done ? f.homeGoals90 : null}
          win={f.outcome === "1"}
          dim={done && f.outcome !== "1"}
        />
        <TeamLine
          name={f.away.label}
          goals={done ? f.awayGoals90 : null}
          win={f.outcome === "2"}
          dim={done && f.outcome !== "2"}
        />
      </div>

      {/* 1 / X / 2 buttons */}
      <div className="grid grid-cols-3 gap-px border-t border-line bg-line">
        {PICKS.map((pick) => {
          const selected = myPick === pick;
          const isResult = done && f.outcome === pick;
          return (
            <button
              key={pick}
              type="button"
              disabled={!open || !me || busy}
              onClick={() => onCast(pick)}
              className={cn(
                "flex flex-col items-center gap-0.5 px-2 py-2.5 transition-colors",
                "disabled:cursor-default",
                selected
                  ? "bg-lime text-on-lime"
                  : isResult
                    ? "bg-lime/15 text-lime"
                    : "bg-surface text-ink-dim",
                open && me && !selected && "hover:bg-bg-2 hover:text-ink"
              )}
              aria-pressed={selected}
            >
              <span className="font-display text-sm font-black uppercase leading-none tracking-tight">
                {labelFor(pick)}
              </span>
              <span className="font-mono text-[10px] font-bold opacity-80">
                {pick}
              </span>
              {f.odds && (
                <span
                  className={cn(
                    "font-mono text-[11px] font-bold tabular",
                    selected ? "opacity-90" : "text-red"
                  )}
                >
                  {fmtCote(f.odds[pick])}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* footer: AI pick + consensus + result */}
      <div className="space-y-2 border-t border-line px-4 py-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            {aiPlayer && <PlayerChip player={aiPlayer} size="sm" />}
            AI:{" "}
            <span
              className={cn(
                "font-bold",
                done ? (ai === f.outcome ? "text-lime" : "text-red") : "text-amber"
              )}
            >
              {labelFor(ai)} ({ai})
            </span>
          </span>
          {loaded && total > 0 && (
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
              {total} pronostic{total === 1 ? "" : "uri"}
            </span>
          )}
        </div>
        {loaded && total > 0 && (
          <ConsensusBar counts={counts} total={total} outcome={done ? f.outcome : null} />
        )}
        {done && myPick !== null && (
          <p
            className={cn(
              "font-mono text-[11px] font-bold uppercase tracking-wider",
              myHit ? "text-lime" : "text-red"
            )}
          >
            {myHit ? "✓ Ai nimerit · +1" : "✗ N-ai nimerit"}
          </p>
        )}
      </div>

      <Link
        href={`/eliminatorii/${f.id}`}
        className="block border-t border-line px-4 py-2 text-center font-mono text-[10px] uppercase tracking-wider text-ink-dim transition-colors hover:bg-bg-2 hover:text-lime"
      >
        Detalii · stadion · statistici →
      </Link>
    </div>
  );
}
