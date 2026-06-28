"use client";

import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Pick, Player } from "@/lib/types";
import type { KnockoutFixture } from "@/lib/providers/espn-knockout";
import { koPicksShared } from "@/lib/ko-picks";
import { useKoPicks, isKoLocked } from "@/components/knockout/use-ko-picks";
import { Flag } from "@/components/ui/flag";
import { ConsensusBar } from "@/components/ui/consensus-bar";
import { Countdown } from "@/components/live/countdown";
import { teamAbbr, teamNameFromSlug, teamSlug } from "@/lib/utils/teams";
import { formatDayLong, formatTime, relativeDay } from "@/lib/utils/format";

const PICKS: Pick[] = ["1", "X", "2"];
const VOTE_PILL: Record<Pick, string> = {
  "1": "bg-lime text-on-lime border-lime",
  X: "bg-ink-dim text-bg border-ink-dim",
  "2": "bg-amber text-on-amber border-amber",
};

/**
 * The home "front" block for the live knockout game: the next/live elimination
 * match with the 1/X/2 pick buttons, consensus and who-picked-what — the same
 * feel as the old group FeaturedMatch, now playable inline.
 */
export function KnockoutFeatured({
  fixture: f,
  players,
}: {
  fixture: KnockoutFixture;
  players: Player[];
}) {
  const { me, setMe, myPicks, picks, loaded, busyId, error, cast } = useKoPicks();

  const humans = players.filter((p) => !p.is_ai);
  const ai = players.find((p) => p.is_ai);
  const open = !isKoLocked(f); // betting closes at kickoff
  const live = f.status === "live";
  const done = f.status === "finished";
  const locked = !open && !done; // started but not yet finished

  const myPick = myPicks.get(f.id) ?? null;
  const aiPick: Pick = f.favorite ?? "1";

  const humanSlugs = new Set(humans.map((h) => h.slug));
  const forMatch = picks.filter(
    (p) => p.match_id === f.id && humanSlugs.has(p.player_slug)
  );
  const pickBySlug = new Map(forMatch.map((p) => [p.player_slug, p.pick]));
  const counts: Record<Pick, number> = { "1": 0, X: 0, "2": 0 };
  for (const p of forMatch) counts[p.pick]++;
  const total = forMatch.length;

  const label = live ? "Acum live" : open ? "Următorul meci" : "Ultimul rezultat";
  const labelFor = (pick: Pick) =>
    pick === "1" ? teamAbbr(f.home.label) : pick === "2" ? teamAbbr(f.away.label) : "Egal";
  const rel = relativeDay(f.kickoff);
  const myHit = done && myPick !== null ? myPick === f.outcome : null;

  return (
    <div className={cn("border bg-surface clip-notch", live ? "border-red" : "border-line-strong")}>
      {/* header band */}
      <div className="flex items-center justify-between border-b border-line bg-bg-2 px-4 py-2.5 sm:px-6">
        <span className="flex min-w-0 items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-lime">
          <span className="truncate">{label}</span>
          <span className="shrink-0 text-ink-faint">· {f.roundTitle}</span>
        </span>
        <span
          className={cn(
            "flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider",
            live ? "text-red" : "text-ink-dim"
          )}
        >
          {live && <span className="h-1 w-1 animate-live bg-red" />}
          {live ? "Live" : formatTime(f.kickoff)}
        </span>
      </div>

      {/* matchup */}
      <div className="px-4 py-6 sm:px-6">
        <p className="mb-2 text-center font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          {rel ? <span className="text-amber">{rel} · </span> : null}
          {formatDayLong(f.kickoff)} · ora {formatTime(f.kickoff)}
        </p>
        {open && (
          <p className="mb-4 text-center">
            <Countdown to={f.kickoff} />
          </p>
        )}

        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-6">
          <TeamSide name={f.home.label} align="right" tone="home" dim={done && f.outcome !== "1"} />
          <KoScore
            home={done ? f.homeGoals90 : null}
            away={done ? f.awayGoals90 : null}
          />
          <TeamSide name={f.away.label} align="left" tone="away" dim={done && f.outcome !== "2"} />
        </div>
      </div>

      {/* your pick */}
      <div className="border-t border-line px-4 py-4 sm:px-6">
        {!koPicksShared && (
          <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-amber">
            ⚠ Se salvează doar pe acest dispozitiv.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
              Joci ca
            </span>
            <span className="relative block">
              <select
                value={me}
                onChange={(e) => setMe(e.target.value)}
                className="appearance-none border border-line-strong bg-bg-2 py-1.5 pl-2.5 pr-8 font-display text-base font-bold uppercase tracking-tight text-ink transition-colors clip-chip focus:border-lime"
              >
                <option value="">— alege —</option>
                {humans.map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
              </select>
              <span
                className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-ink-faint"
                aria-hidden
              >
                ▾
              </span>
            </span>
          </label>
          {done && myPick !== null && (
            <span
              className={cn(
                "font-mono text-[11px] font-bold uppercase tracking-wider",
                myHit ? "text-lime" : "text-red"
              )}
            >
              {myHit ? "✓ Ai nimerit · +1" : "✗ N-ai nimerit"}
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {PICKS.map((pick) => {
            const selected = myPick === pick;
            const isResult = done && f.outcome === pick;
            return (
              <button
                key={pick}
                type="button"
                disabled={!open || !me || busyId === f.id}
                onClick={() => cast(f.id, !isKoLocked(f), pick)}
                aria-pressed={selected}
                className={cn(
                  "flex flex-col items-center gap-0.5 border px-2 py-3 transition-colors clip-chip disabled:cursor-default",
                  selected
                    ? "border-lime bg-lime text-on-lime"
                    : isResult
                      ? "border-lime/50 bg-lime/10 text-lime"
                      : "border-line-strong bg-bg-2 text-ink-dim",
                  open && me && !selected && "hover:border-lime hover:text-ink"
                )}
              >
                <span className="font-display text-base font-black uppercase leading-none tracking-tight">
                  {labelFor(pick)}
                </span>
                <span className="font-mono text-[10px] font-bold opacity-80">{pick}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-red">
            ⚠ {error}
          </p>
        )}
        {!me && (
          <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
            Alege-ți numele ca să pui pronosticul.
          </p>
        )}
        {locked && (
          <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-wider text-amber">
            🔒 Pronosticuri închise — meciul a început.
          </p>
        )}
      </div>

      {/* who guessed what */}
      <div className="border-t border-line px-4 py-4 sm:px-6">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ink-dim">
            Ce a zis fiecare {loaded && total > 0 ? `· ${total}` : ""}
          </p>
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            AI:{" "}
            <span
              className={cn(
                "font-bold",
                done ? (aiPick === f.outcome ? "text-lime" : "text-red") : "text-amber"
              )}
            >
              {labelFor(aiPick)} ({aiPick})
            </span>
          </span>
        </div>

        {total > 0 && (
          <div className="mx-auto mb-4 max-w-sm">
            <ConsensusBar counts={counts} total={total} outcome={done ? f.outcome : null} />
          </div>
        )}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {[...humans, ...(ai ? [ai] : [])].map((p) => {
            const pick = p.is_ai ? aiPick : pickBySlug.get(p.slug) ?? null;
            const correct = done && pick !== null && pick === f.outcome;
            const wrong = done && pick !== null && pick !== f.outcome;
            return (
              <Link
                key={p.slug}
                href={`/jucator/${p.slug}`}
                className={cn(
                  "flex items-center gap-2 border border-line bg-bg-2 px-3 py-2 transition-colors hover:border-lime",
                  p.is_ai && "border-amber/40",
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
                <span className="truncate font-display text-base font-bold uppercase tracking-tight">
                  {p.name}
                </span>
                {p.is_ai && (
                  <span className="ml-auto font-mono text-[9px] font-bold uppercase tracking-wider text-amber">
                    BOT
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 divide-x divide-line border-t border-line">
        <Link
          href={`/eliminatorii/${f.id}`}
          className="block px-4 py-3 text-center font-display text-sm font-bold uppercase tracking-wide text-ink-dim transition-colors hover:bg-surface-2 hover:text-lime"
        >
          Detalii meci →
        </Link>
        <Link
          href="/pronostic"
          className="block px-4 py-3 text-center font-display text-sm font-bold uppercase tracking-wide text-ink-dim transition-colors hover:bg-surface-2 hover:text-lime"
        >
          Toate pronosticurile →
        </Link>
      </div>
    </div>
  );
}

function KoScore({ home, away }: { home: number | null; away: number | null }) {
  if (home !== null && away !== null) {
    return (
      <span className="font-mono text-4xl font-black tabular sm:text-5xl">
        {home}
        <span className="px-1 text-ink-faint">–</span>
        {away}
      </span>
    );
  }
  return (
    <span className="font-display text-2xl font-black uppercase tracking-tight text-ink-faint">
      vs
    </span>
  );
}

function TeamSide({
  name,
  align,
  tone,
  dim,
}: {
  name: string;
  align: "left" | "right";
  tone: "home" | "away";
  dim: boolean;
}) {
  const known = teamNameFromSlug(teamSlug(name));
  const nameCls = cn(
    "font-display text-xl font-extrabold uppercase leading-[0.95] tracking-tight sm:text-2xl",
    dim ? "text-ink-dim" : tone === "home" ? "text-lime" : "text-amber"
  );
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1",
        align === "right" ? "items-end text-right" : "items-start text-left"
      )}
    >
      <Flag name={name} size="lg" className="shadow-hard sm:h-9 sm:w-[3.375rem]" />
      {known ? (
        <Link href={`/echipa/${teamSlug(name)}`} className={cn(nameCls, "transition-opacity hover:opacity-80")}>
          {name}
        </Link>
      ) : (
        <span className={nameCls}>{name}</span>
      )}
    </div>
  );
}
