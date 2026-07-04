import type { Metadata } from "next";
import Link from "next/link";
import { getMatches, getPicks, getPlayers } from "@/lib/dal/data";
import { consensus } from "@/lib/dal/standings";
import { missingPickers } from "@/lib/dal/insights";
import { MatchCard } from "@/components/match/match-card";
import { dayKey, formatDayLong, relativeDay } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import type { Match } from "@/lib/types";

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

  // Only meaningful for matches the family actually predicts (group stage);
  // knockout matches have no picks yet, so don't nag "16 lipsesc".
  const hasPicks = (m: Match) => picks.some((p) => p.match_id === m.id && p.pick);
  const missingFor = (m: Match) =>
    m.status === "scheduled" && hasPicks(m)
      ? missingPickers(m, players, picks).length
      : undefined;

  const filtered = applyFilter(matches, f);

  // group by day
  const groups = new Map<string, Match[]>();
  for (const m of filtered) {
    const k = dayKey(m.kickoff_at);
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push(m);
  }
  const days = [...groups.entries()].sort(([a], [b]) => (a < b ? -1 : 1));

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

      {days.length === 0 && (
        <p className="mt-10 font-mono text-sm text-ink-faint">Niciun meci aici.</p>
      )}

      <div className="mt-8 space-y-10">
        {days.map(([key, dayMatches]) => {
          const rel = relativeDay(dayMatches[0]?.kickoff_at);
          return (
            <section key={key}>
              <div className="mb-4 flex items-baseline gap-3 border-b border-line pb-2">
                <h2 className="font-display text-2xl font-bold uppercase tracking-tight">
                  {formatDayLong(dayMatches[0]?.kickoff_at) || "Programare TBD"}
                </h2>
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
                    missing={missingFor(m)}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
