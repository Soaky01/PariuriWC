import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { getMatches, getPicks, getPlayers } from "@/lib/dal/data";
import { getKnockoutFixtures, getKoPicks, knockoutStarted } from "@/lib/dal/knockout";
import { consensus } from "@/lib/dal/standings";
import { missingPickers } from "@/lib/dal/insights";
import { MatchCard } from "@/components/match/match-card";
import { KnockoutMatchCard } from "@/components/knockout/knockout-match-card";
import { PhaseSwitch } from "@/components/ui/phase-switch";
import { ScrollToLive } from "@/components/match/scroll-to-live";
import { LiveRefresher } from "@/components/live/live-refresher";
import { dayKey, formatDayLong, relativeDay } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { Match, MatchStatus, Pick, PickRow, Player } from "@/lib/types";
import type { KnockoutFixture } from "@/lib/providers/espn-knockout";

export const revalidate = 60;
export const metadata: Metadata = { title: "Meciuri — CM 2026 × Ciucu" };

const FILTERS = [
  { key: "toate", label: "Toate" },
  { key: "live", label: "Live" },
  { key: "urmeaza", label: "Urmează" },
  { key: "jucate", label: "Jucate" },
] as const;

function byFilter<T extends { status: MatchStatus }>(items: T[], f: string): T[] {
  if (f === "live") return items.filter((m) => m.status === "live");
  if (f === "urmeaza") return items.filter((m) => m.status === "scheduled");
  if (f === "jucate") return items.filter((m) => m.status === "finished");
  return items;
}

/** Bucket by Romania-local calendar day, ordered ascending (or descending). */
function dayGroups<T>(
  items: T[],
  dayOf: (t: T) => string,
  reverse = false
): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const it of items) {
    const k = dayOf(it);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(it);
  }
  return [...groups.entries()].sort(([a], [b]) =>
    a === b ? 0 : a < b ? (reverse ? 1 : -1) : reverse ? -1 : 1
  );
}

export default async function MeciuriPage({
  searchParams,
}: {
  searchParams: Promise<{ f?: string }>;
}) {
  const { f = "toate" } = await searchParams;
  const [matches, picks, players, fixtures, koPicks] = await Promise.all([
    getMatches(),
    getPicks(),
    getPlayers(),
    getKnockoutFixtures(),
    getKoPicks(),
  ]);

  const koStarted = knockoutStarted(fixtures);
  const realFixtures = fixtures.filter((x) => x.bothReal);
  const koCons = koConsensusMap(realFixtures, koPicks, players);

  const groupView = <GroupView f={f} matches={matches} picks={picks} players={players} />;
  const koView = <KnockoutView f={f} fixtures={realFixtures} cons={koCons} />;

  const anyLive =
    matches.some((m) => m.status === "live") ||
    realFixtures.some((x) => x.status === "live");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {anyLive && <LiveRefresher />}
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          {koStarted ? "Faza eliminatorie" : "Programul complet"}
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
          Meciuri
        </h1>
      </header>

      {/* filter tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((opt) => (
          <Link
            key={opt.key}
            href={opt.key === "toate" ? "/meciuri" : `/meciuri?f=${opt.key}`}
            className={cn(
              "border px-4 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors clip-chip",
              f === opt.key
                ? "border-lime bg-lime text-on-lime"
                : "border-line-strong bg-surface text-ink-dim hover:border-lime hover:text-ink"
            )}
          >
            {opt.label}
          </Link>
        ))}
      </div>

      {f === "toate" && anyLive && <ScrollToLive />}

      <div className="mt-8">
        {koStarted ? (
          <PhaseSwitch knockout={koView} group={groupView} />
        ) : (
          groupView
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* group (old) view                                                    */
/* ------------------------------------------------------------------ */

function GroupView({
  f,
  matches,
  picks,
  players,
}: {
  f: string;
  matches: Match[];
  picks: PickRow[];
  players: Player[];
}) {
  const kickoffOf = (m: Match) => m.kickoff_at;
  const dayOf = (m: Match) => dayKey(m.kickoff_at);
  const renderMatch = (m: Match) => (
    <MatchCard
      key={m.id}
      match={m}
      consensus={consensus(picks, m.id)}
      missing={
        m.status === "scheduled" ? missingPickers(m, players, picks).length : undefined
      }
    />
  );

  if (f !== "toate") {
    const groups = dayGroups(byFilter(matches, f), dayOf, f === "jucate");
    if (groups.length === 0)
      return <p className="font-mono text-sm text-ink-faint">Niciun meci aici.</p>;
    return <DayGroupList groups={groups} kickoffOf={kickoffOf} renderItem={renderMatch} />;
  }

  const live = matches.filter((m) => m.status === "live");
  const upcoming = matches.filter((m) => m.status === "scheduled");
  const finished = matches.filter((m) => m.status === "finished");
  return (
    <div className="space-y-14">
      <StatusBlock id="live-now" title="Live" accent="lime" live count={live.length}
        groups={dayGroups(live, dayOf)} kickoffOf={kickoffOf} renderItem={renderMatch} />
      <StatusBlock title="Urmează" accent="amber" count={upcoming.length}
        groups={dayGroups(upcoming, dayOf)} kickoffOf={kickoffOf} renderItem={renderMatch} />
      <StatusBlock title="Jucate" accent="dim" count={finished.length}
        groups={dayGroups(finished, dayOf, true)} kickoffOf={kickoffOf} renderItem={renderMatch} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* knockout (new) view                                                 */
/* ------------------------------------------------------------------ */

function koConsensusMap(
  fixtures: KnockoutFixture[],
  koPicks: PickRow[],
  players: Player[]
): Map<number, { counts: Record<Pick, number>; total: number }> {
  const humanSlugs = new Set(players.filter((p) => !p.is_ai).map((p) => p.slug));
  const map = new Map<number, { counts: Record<Pick, number>; total: number }>();
  for (const f of fixtures) map.set(f.id, { counts: { "1": 0, X: 0, "2": 0 }, total: 0 });
  for (const p of koPicks) {
    if (!p.pick || !humanSlugs.has(p.player_slug)) continue;
    const e = map.get(p.match_id);
    if (!e) continue;
    e.counts[p.pick]++;
    e.total++;
  }
  return map;
}

function KnockoutView({
  f,
  fixtures,
  cons,
}: {
  f: string;
  fixtures: KnockoutFixture[];
  cons: Map<number, { counts: Record<Pick, number>; total: number }>;
}) {
  if (fixtures.length === 0)
    return (
      <p className="font-mono text-sm text-ink-faint">
        Echipele din faza eliminatorie încă nu sunt cunoscute.
      </p>
    );

  const kickoffOf = (x: KnockoutFixture) => x.kickoff;
  const dayOf = (x: KnockoutFixture) => dayKey(x.kickoff);
  const render = (x: KnockoutFixture) => (
    <KnockoutMatchCard key={x.id} fixture={x} consensus={cons.get(x.id)} />
  );

  if (f !== "toate") {
    const groups = dayGroups(byFilter(fixtures, f), dayOf, f === "jucate");
    if (groups.length === 0)
      return <p className="font-mono text-sm text-ink-faint">Niciun meci aici.</p>;
    return <DayGroupList groups={groups} kickoffOf={kickoffOf} renderItem={render} />;
  }

  const live = fixtures.filter((x) => x.status === "live");
  const upcoming = fixtures.filter((x) => x.status === "scheduled");
  const finished = fixtures.filter((x) => x.status === "finished");
  return (
    <div className="space-y-14">
      <StatusBlock id="live-now" title="Live" accent="lime" live count={live.length}
        groups={dayGroups(live, dayOf)} kickoffOf={kickoffOf} renderItem={render} />
      <StatusBlock title="Urmează" accent="amber" count={upcoming.length}
        groups={dayGroups(upcoming, dayOf)} kickoffOf={kickoffOf} renderItem={render} />
      <StatusBlock title="Jucate" accent="dim" count={finished.length}
        groups={dayGroups(finished, dayOf, true)} kickoffOf={kickoffOf} renderItem={render} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* shared layout pieces (generic over the item type)                   */
/* ------------------------------------------------------------------ */

function StatusBlock<T>({
  id,
  title,
  accent,
  live = false,
  groups,
  count,
  kickoffOf,
  renderItem,
}: {
  id?: string;
  title: string;
  accent: "lime" | "amber" | "dim";
  live?: boolean;
  groups: [string, T[]][];
  count: number;
  kickoffOf: (t: T) => string | null;
  renderItem: (t: T) => ReactNode;
}) {
  if (count === 0) return null;
  const accentText =
    accent === "lime" ? "text-lime" : accent === "amber" ? "text-amber" : "text-ink-dim";
  return (
    <section id={id} className="scroll-mt-4">
      <div className="mb-5 flex items-center gap-3 border-b-2 border-line-strong pb-2">
        {live && (
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-lime" />
          </span>
        )}
        <h2 className={cn("font-display text-3xl font-black uppercase tracking-tight sm:text-4xl", accentText)}>
          {title}
        </h2>
        <span className="ml-auto font-mono text-xs uppercase tracking-wider text-ink-faint">
          {count} {count === 1 ? "meci" : "meciuri"}
        </span>
      </div>
      <DayGroupList groups={groups} kickoffOf={kickoffOf} renderItem={renderItem} />
    </section>
  );
}

function DayGroupList<T>({
  groups,
  kickoffOf,
  renderItem,
}: {
  groups: [string, T[]][];
  kickoffOf: (t: T) => string | null;
  renderItem: (t: T) => ReactNode;
}) {
  return (
    <div className="space-y-10">
      {groups.map(([key, items]) => {
        const k0 = kickoffOf(items[0]);
        const rel = relativeDay(k0);
        return (
          <div key={key}>
            <div className="mb-4 flex items-baseline gap-3 border-b border-line pb-2">
              <h3 className="font-display text-xl font-bold uppercase tracking-tight">
                {formatDayLong(k0) || "Programare TBD"}
              </h3>
              {rel && (
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber">
                  {rel}
                </span>
              )}
              <span className="ml-auto font-mono text-xs uppercase tracking-wider text-ink-faint">
                {items.length} meciuri
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">{items.map(renderItem)}</div>
          </div>
        );
      })}
    </div>
  );
}
