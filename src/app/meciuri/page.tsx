import type { Metadata } from "next";
import Link from "next/link";
import { getMatches, getPicks, getPlayers } from "@/lib/dal/data";
import { consensus } from "@/lib/dal/standings";
import { missingPickers } from "@/lib/dal/insights";
import { MatchCard } from "@/components/match/match-card";
import { ScrollToLive } from "@/components/match/scroll-to-live";
import { dayKey, formatDayLong, relativeDay } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { Match, PickRow, Player } from "@/lib/types";

export const revalidate = 60;
export const metadata: Metadata = { title: "Meciuri — CM 2026 × Ciucu" };

const FILTERS = [
  { key: "toate", label: "Toate" },
  { key: "live", label: "Live" },
  { key: "urmeaza", label: "Urmează" },
  { key: "jucate", label: "Jucate" },
] as const;

function applyFilter(matches: Match[], f: string): Match[] {
  if (f === "live") return matches.filter((m) => m.status === "live");
  if (f === "urmeaza") return matches.filter((m) => m.status === "scheduled");
  if (f === "jucate") return matches.filter((m) => m.status === "finished");
  return matches;
}

/** Bucket matches by Romania-local calendar day, ordered ascending (or descending). */
function dayGroups(matches: Match[], reverse = false): [string, Match[]][] {
  const groups = new Map<string, Match[]>();
  for (const m of matches) {
    const k = dayKey(m.kickoff_at);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(m);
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
  const [matches, picks, players] = await Promise.all([
    getMatches(),
    getPicks(),
    getPlayers(),
  ]);

  const live = matches.filter((m) => m.status === "live");
  const upcoming = matches.filter((m) => m.status === "scheduled");
  const finished = matches.filter((m) => m.status === "finished");

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <header className="border-b border-line-strong pb-6">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Programul complet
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

      {f === "toate" && live.length > 0 && <ScrollToLive />}

      {f === "toate" ? (
        <div className="mt-10 space-y-14">
          <StatusBlock
            id="live-now"
            title="Live"
            accent="lime"
            live
            groups={dayGroups(live)}
            count={live.length}
            picks={picks}
            players={players}
          />
          <StatusBlock
            title="Urmează"
            accent="amber"
            groups={dayGroups(upcoming)}
            count={upcoming.length}
            picks={picks}
            players={players}
          />
          <StatusBlock
            title="Jucate"
            accent="dim"
            groups={dayGroups(finished, true)}
            count={finished.length}
            picks={picks}
            players={players}
          />
        </div>
      ) : (
        <SingleFilterView
          groups={dayGroups(applyFilter(matches, f), f === "jucate")}
          picks={picks}
          players={players}
        />
      )}
    </div>
  );
}

function SingleFilterView({
  groups,
  picks,
  players,
}: {
  groups: [string, Match[]][];
  picks: PickRow[];
  players: Player[];
}) {
  if (groups.length === 0) {
    return (
      <p className="mt-10 font-mono text-sm text-ink-faint">Niciun meci aici.</p>
    );
  }
  return (
    <div className="mt-8">
      <DayGroupList groups={groups} picks={picks} players={players} />
    </div>
  );
}

function StatusBlock({
  id,
  title,
  accent,
  live = false,
  groups,
  count,
  picks,
  players,
}: {
  id?: string;
  title: string;
  accent: "lime" | "amber" | "dim";
  live?: boolean;
  groups: [string, Match[]][];
  count: number;
  picks: PickRow[];
  players: Player[];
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
        <h2
          className={cn(
            "font-display text-3xl font-black uppercase tracking-tight sm:text-4xl",
            accentText
          )}
        >
          {title}
        </h2>
        <span className="ml-auto font-mono text-xs uppercase tracking-wider text-ink-faint">
          {count} {count === 1 ? "meci" : "meciuri"}
        </span>
      </div>
      <DayGroupList groups={groups} picks={picks} players={players} />
    </section>
  );
}

function DayGroupList({
  groups,
  picks,
  players,
}: {
  groups: [string, Match[]][];
  picks: PickRow[];
  players: Player[];
}) {
  return (
    <div className="space-y-10">
      {groups.map(([key, dayMatches]) => {
        const rel = relativeDay(dayMatches[0]?.kickoff_at);
        return (
          <div key={key}>
            <div className="mb-4 flex items-baseline gap-3 border-b border-line pb-2">
              <h3 className="font-display text-xl font-bold uppercase tracking-tight">
                {formatDayLong(dayMatches[0]?.kickoff_at) || "Programare TBD"}
              </h3>
              {rel && (
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-amber">
                  {rel}
                </span>
              )}
              <span className="ml-auto font-mono text-xs uppercase tracking-wider text-ink-faint">
                {dayMatches.length} meciuri
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {dayMatches.map((m) => (
                <MatchCard
                  key={m.id}
                  match={m}
                  consensus={consensus(picks, m.id)}
                  missing={
                    m.status === "scheduled"
                      ? missingPickers(m, players, picks).length
                      : undefined
                  }
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
