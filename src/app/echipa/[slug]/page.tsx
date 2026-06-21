import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import { getMatches, getPicks } from "@/lib/dal/data";
import { consensus } from "@/lib/dal/standings";
import { Panel, SectionHeading } from "@/components/ui/panel";
import { MatchCard } from "@/components/match/match-card";
import {
  teamSlug,
  teamNameFromSlug,
  ALL_TEAM_NAMES,
} from "@/lib/utils/teams";
import { Flag } from "@/components/ui/flag";
import { countryInfo } from "@/lib/data/countries";

export const revalidate = 60;

export async function generateStaticParams() {
  return ALL_TEAM_NAMES.map((name) => ({ slug: teamSlug(name) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const name = teamNameFromSlug(slug);
  return { title: name ? `${name} — CM 2026 × Ciucu` : "Echipă" };
}

export default async function TeamPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const name = teamNameFromSlug(slug);
  if (!name) notFound();

  const [matches, picks] = await Promise.all([getMatches(), getPicks()]);
  const mine = matches.filter((m) => m.home === name || m.away === name);
  if (mine.length === 0) notFound();

  const info = countryInfo(name);

  // Tournament record so far (finished matches only), from this team's side.
  let w = 0,
    d = 0,
    l = 0,
    gf = 0,
    ga = 0;
  for (const m of mine) {
    if (m.status !== "finished" || m.home_goals === null || m.away_goals === null)
      continue;
    const isHome = m.home === name;
    const my = isHome ? m.home_goals : m.away_goals;
    const opp = isHome ? m.away_goals : m.home_goals;
    gf += my;
    ga += opp;
    if (my > opp) w++;
    else if (my === opp) d++;
    else l++;
  }
  const playedCount = w + d + l;

  const upcoming = mine.filter((m) => m.status === "scheduled");
  const played = mine.filter((m) => m.status !== "scheduled");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/meciuri"
        className="font-mono text-xs uppercase tracking-wider text-ink-dim hover:text-lime"
      >
        ← Toate meciurile
      </Link>

      {/* hero */}
      <Panel className="relative mt-4 overflow-hidden p-6 sm:p-8">
        <div className="chalk-grid pointer-events-none absolute inset-0 opacity-25" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-4">
            <Flag name={name} size="xl" className="h-14 w-[5.25rem] shadow-hard sm:h-[4.5rem] sm:w-[6.75rem]" />
            <div className="min-w-0">
              <h1 className="font-display text-5xl font-black uppercase leading-[0.85] tracking-tight sm:text-7xl">
                {name}
              </h1>
              {info && (
                <p className="mt-2 font-mono text-sm uppercase tracking-wider text-ink-dim">
                  {info.nickname} · {info.confederation}
                </p>
              )}
            </div>
          </div>

          {info && (
            <>
              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <BigStat value={info.titles} label="titluri mondiale" accent={info.titles > 0} />
                <BigStat value={info.finals} label="finale jucate" />
                <BigStat value={info.appearances} label="participări (cu 2026)" />
                <BigStat value={playedCount > 0 ? `${w}-${d}-${l}` : "—"} label="bilanț la turneu" />
              </div>

              <div className="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-lime">
                    Cea mai bună clasare
                  </p>
                  <p className="mt-1 font-display text-2xl font-black uppercase tracking-tight">
                    {info.bestFinish}
                  </p>
                </div>
                {playedCount > 0 && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-lime">
                      Goluri la turneu
                    </p>
                    <p className="mt-1 font-display text-2xl font-black uppercase tracking-tight tabular">
                      {gf}
                      <span className="text-ink-faint"> : </span>
                      {ga}
                    </p>
                  </div>
                )}
              </div>

              <p className="mt-6 border-t border-line pt-6 font-sans text-base leading-relaxed text-ink-dim">
                {info.blurb}
              </p>
            </>
          )}

          {!info && (
            <p className="mt-6 font-sans text-base text-ink-dim">
              Bilanț la turneu:{" "}
              <span className="font-mono font-bold text-ink">
                {playedCount > 0 ? `${w}-${d}-${l}` : "încă niciun meci jucat"}
              </span>
            </p>
          )}
        </div>
      </Panel>

      {/* upcoming */}
      {upcoming.length > 0 && (
        <>
          <SectionHeading className="mt-10" kicker="Ce urmează" title="Meciuri viitoare" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {upcoming.map((m) => (
              <MatchCard key={m.id} match={m} consensus={consensus(picks, m.id)} />
            ))}
          </div>
        </>
      )}

      {/* played */}
      {played.length > 0 && (
        <>
          <SectionHeading className="mt-10" kicker="Istoric" title="Meciuri jucate" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {played.map((m) => (
              <MatchCard key={m.id} match={m} consensus={consensus(picks, m.id)} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function BigStat({
  value,
  label,
  accent,
}: {
  value: React.ReactNode;
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="border border-line bg-bg-2 p-3">
      <p
        className={cn(
          "font-mono text-3xl font-bold leading-none tabular sm:text-4xl",
          accent ? "text-lime" : "text-ink"
        )}
      >
        {value}
      </p>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
        {label}
      </p>
    </div>
  );
}
