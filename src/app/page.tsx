import Link from "next/link";
import { getChampions, getMatches, getPicks, getPlayers } from "@/lib/dal/data";
import {
  getKnockoutFixtures,
  knockoutStarted,
  activeRoundKey,
  roundsWithFixtures,
  type KnockoutFixture,
} from "@/lib/dal/knockout";
import { ChampionBoard } from "@/components/champions/champion-board";
import { KnockoutStandings } from "@/components/knockout/knockout-standings";
import { KnockoutFeatured } from "@/components/knockout/knockout-featured";
import { PhaseSwitch } from "@/components/ui/phase-switch";
import {
  computeStandings,
  consensus,
  finishedMatches,
  picksForMatch,
} from "@/lib/dal/standings";
import {
  brainCalls,
  dailyRecap,
  humanVsAi,
  missingPickers,
  splitMatches,
} from "@/lib/dal/insights";
import { PlayerChip } from "@/components/ui/player-chip";
import { factForMatch, factOfTheDay } from "@/lib/data/fun-facts";
import { formatDay, formatTime, relativeDay } from "@/lib/utils/format";
import { SectionHeading, ButtonLink } from "@/components/ui/panel";
import { MatchCard } from "@/components/match/match-card";
import { FeaturedMatch } from "@/components/match/featured-match";
import { StandingsTable } from "@/components/standings/standings-table";
import { LiveRefresher } from "@/components/live/live-refresher";
import { Flag } from "@/components/ui/flag";
import { KO_BETTING_OPEN } from "@/lib/features";

export const revalidate = 60;

export default async function HomePage() {
  const [players, matches, picks, champions, fixtures] = await Promise.all([
    getPlayers(),
    getMatches(),
    getPicks(),
    getChampions(),
    getKnockoutFixtures(),
  ]);
  const standings = computeStandings(players, matches, picks);
  const { live, upcoming, finished } = splitMatches(matches);

  const koStarted = knockoutStarted(fixtures);
  const koActiveKey = activeRoundKey(fixtures);
  const koActiveRound =
    roundsWithFixtures(fixtures).find((r) => r.key === koActiveKey) ?? null;
  const koLive = fixtures.some((f) => f.bothReal && f.status === "live");
  // The knockout games to surface first: live, then the soonest upcoming. If
  // none are pending (round between matches), fall back to the latest played.
  const koPending = fixtures
    .filter((f) => f.bothReal && f.status !== "finished")
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "live" ? -1 : 1;
      return (a.kickoff ?? "") < (b.kickoff ?? "") ? -1 : 1;
    });
  const koPlayed = fixtures
    .filter((f) => f.bothReal && f.status === "finished")
    .sort((a, b) => ((a.kickoff ?? "") > (b.kickoff ?? "") ? -1 : 1));
  const featuredKo = koPending[0] ?? koPlayed[0] ?? null;
  const koRest = koPending.filter((f) => f.id !== featuredKo?.id).slice(0, 4);
  const finishedCount = finishedMatches(matches).length;
  const vsAi = humanVsAi(standings);
  const calls = brainCalls(matches, picks, 3);
  const recap = dailyRecap(players, matches, picks);

  const leader = standings[0];
  const penguin = [...standings].reverse().find((s) => s.tier === "penguin");

  // The match everyone wants to see first: live > next up > last played.
  const featured = live[0] ?? upcoming[0] ?? finished[0] ?? null;
  const featuredLabel = live[0]
    ? "Acum live"
    : upcoming[0]
      ? "Următorul meci"
      : "Ultimul rezultat";
  const featuredMissing =
    featured?.status === "scheduled" ? missingPickers(featured, players, picks) : [];

  // The fun fact prefers whatever match is live right now (knockout first, then
  // group), so it feels tied to the action. With no live game it falls back to
  // the daily rotating trivia.
  const liveKo = fixtures.find((f) => f.bothReal && f.status === "live") ?? null;
  const liveGroup = live[0] ?? null;
  let factText: string;
  let factHref: string;
  let factLive = false;
  if (liveKo) {
    factText = factForMatch(liveKo.home.label, liveKo.away.label) ?? factOfTheDay().fact;
    factHref = `/eliminatorii/${liveKo.id}`;
    factLive = true;
  } else if (liveGroup) {
    factText = factForMatch(liveGroup.home, liveGroup.away) ?? factOfTheDay().fact;
    factHref = `/meci/${liveGroup.id}`;
    factLive = true;
  } else {
    const daily = factOfTheDay();
    factText = daily.fact;
    factHref = `/meci/${daily.matchId}`;
  }

  const nextOnes = upcoming.filter((m) => m.id !== featured?.id).slice(0, 3);
  const recent = finished.filter((m) => m.id !== featured?.id).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {(live.length > 0 || koLive) && <LiveRefresher />}
      {/* ---------- COMPACT HERO ---------- */}
      <section className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-display text-4xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl">
            Cupa Mondială <span className="text-lime">2026</span>
          </h1>
          <p className="mt-1 font-mono text-xs uppercase tracking-[0.2em] text-ink-dim">
            {koStarted
              ? "× Ciucu · Faza eliminatorie a început"
              : `× Ciucu · ${finishedCount}/72 meciuri jucate`}
          </p>
        </div>
        <div className="flex items-start gap-6">
          {leader && (
            <HeroStat
              tone="lider"
              label="Primul"
              emoji="🦁"
              name={leader.player.name}
              points={leader.points}
              href={`/jucator/${leader.player.slug}`}
            />
          )}
          {penguin && penguin.player.slug !== leader?.player.slug && (
            <HeroStat
              tone="ultim"
              label="Ultimul"
              emoji="🐧"
              name={penguin.player.name}
              points={penguin.points}
              href={`/jucator/${penguin.player.slug}`}
            />
          )}
        </div>
      </section>

      {/* ---------- FUN FACT OF THE DAY ---------- */}
      <Link
        href={factHref}
        className="mt-5 flex items-start gap-2.5 border border-line bg-bg-2 px-4 py-3 clip-notch transition-colors hover:border-lime"
      >
        <span className="text-lg leading-none" aria-hidden>
          💡
        </span>
        <span className="min-w-0">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-lime">
            {factLive ? "Despre meciul live" : "Știai că?"}
          </span>
          <span className="mt-0.5 block text-sm leading-snug text-ink-dim">{factText}</span>
        </span>
      </Link>

      {/* ---------- KNOCKOUT FRONT: the main game, playable inline ---------- */}
      {koStarted && featuredKo && (
        <section className="mt-6">
          <KnockoutFeatured fixture={featuredKo} players={players} />
          {KO_BETTING_OPEN && (
            <Link
              href="/pronostic"
              className="mt-3 flex items-center justify-center gap-2 border border-lime bg-lime px-4 py-3 font-display text-lg font-bold uppercase tracking-wide text-on-lime transition-colors clip-notch hover:bg-transparent hover:text-lime"
            >
              Pune-ți pronosticul{koActiveRound ? ` pe ${koActiveRound.title.toLowerCase()}` : ""}
              <span aria-hidden>→</span>
            </Link>
          )}
        </section>
      )}
      {koStarted && koRest.length > 0 && (
        <section className="mt-8">
          <SectionHeading kicker="Urmează" title="Eliminatorii" href="/eliminatorii" />
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {koRest.map((f) => (
              <KoLeadCard key={f.id} f={f} />
            ))}
          </div>
        </section>
      )}

      {/* ---------- FEATURED MATCH + PICKS (group phase) ---------- */}
      {!koStarted && featured && (
        <section className="mt-6">
          <FeaturedMatch
            match={featured}
            players={players}
            picks={picksForMatch(picks, featured.id)}
            consensus={consensus(picks, featured.id)}
            label={featuredLabel}
            missing={featuredMissing}
          />
        </section>
      )}

      {/* ---------- STANDINGS + SIDE ---------- */}
      <section className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <SectionHeading kicker="Cursa pentru 🦁" title="Clasament" href="/clasament" />
          <div className="mt-5">
            {koStarted && koActiveKey ? (
              <PhaseSwitch
                knockout={
                  <KnockoutStandings
                    players={players}
                    fixtures={fixtures}
                    roundKey={koActiveKey}
                    roundLabel={koActiveRound?.title.toLowerCase()}
                    compact
                  />
                }
                group={<StandingsTable rows={standings} compact />}
              />
            ) : (
              <StandingsTable rows={standings} compact />
            )}
          </div>
        </div>

        <div className="space-y-10">
          {recap && recap.winners.length > 0 && (
            <div className="border border-line-strong bg-surface p-5 clip-notch">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-lime">
                Recapitulare · {formatDay(recap.kickoff)}
              </p>
              <p className="mt-1 font-sans text-sm text-ink-dim">
                {recap.matchCount} meciuri jucate. Cel mai bun:
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {recap.winners.slice(0, 3).map((w) => (
                  <Link
                    key={w.slug}
                    href={`/jucator/${w.slug}`}
                    className="flex items-center gap-2 border border-line bg-bg-2 px-2.5 py-1.5 transition-colors hover:border-lime"
                  >
                    <PlayerChip player={w} size="sm" />
                    <span className="font-display text-base font-bold uppercase tracking-tight">
                      {w.name}
                    </span>
                  </Link>
                ))}
                <span className="font-mono text-sm font-bold text-lime">
                  {recap.topCorrect}/{recap.matchCount}
                </span>
              </div>
            </div>
          )}

          {vsAi && (
            <div className="border border-amber/40 bg-amber/[0.06] p-5 clip-notch">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-amber">
                Om vs. Mașină
              </p>
              <p className="mt-1 font-display text-2xl font-black uppercase leading-none tracking-tight">
                Bați AI-ul?
              </p>
              <p className="mt-3 font-sans text-sm text-ink-dim">
                <span className="font-mono text-xl font-bold text-lime">{vsAi.above}</span>{" "}
                îl bat ·{" "}
                <span className="font-mono text-xl font-bold text-red">{vsAi.below}</span>{" "}
                sub el · AI are{" "}
                <span className="font-mono font-bold text-ink">{vsAi.ai.points}</span> p
                (locul {vsAi.ai.rank}).
              </p>
            </div>
          )}

          {nextOnes.length > 0 && (
            <div>
              <SectionHeading kicker="Urmează" title="Meciuri" href="/meciuri" />
              <div className="mt-5 space-y-3">
                {nextOnes.map((m) => (
                  <MatchCard
                    key={m.id}
                    match={m}
                    consensus={consensus(picks, m.id)}
                    missing={missingPickers(m, players, picks).length}
                  />
                ))}
              </div>
            </div>
          )}

          {recent.length > 0 && (
            <div>
              <SectionHeading kicker="Tocmai jucate" title="Rezultate" href="/meciuri" />
              <div className="mt-5 space-y-3">
                {recent.map((m) => (
                  <MatchCard key={m.id} match={m} consensus={consensus(picks, m.id)} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ---------- BRAIN CALLS ---------- */}
      {calls.length > 0 && (
        <section className="mt-12">
          <SectionHeading kicker="Genii contrarianiste" title="Cele mai tari ponturi" />
          <div className="mt-5 grid gap-2 sm:grid-cols-3">
            {calls.map((c) => (
              <Link
                key={c.match.id}
                href={`/meci/${c.match.id}`}
                className="flex items-center justify-between gap-3 border border-line bg-surface px-4 py-3 transition-colors hover:border-lime"
              >
                <span className="flex min-w-0 items-center gap-2 font-display text-base font-bold uppercase tracking-tight">
                  <Flag name={c.match.home} size="xs" />
                  <span className="truncate">
                    {c.match.home} {c.match.home_goals}-{c.match.away_goals} {c.match.away}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-xs uppercase tracking-wider text-lime">
                  {c.correctCount}/{c.totalPicks}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {champions.length > 0 && (
        <section className="mt-12">
          <SectionHeading
            kicker="Pariul cel mare 🏆"
            title="Cine câștigă Mondialul?"
          />
          <div className="mt-5">
            <ChampionBoard champions={champions} players={players} />
          </div>
        </section>
      )}

      <div className="mt-12 flex flex-wrap gap-3">
        <ButtonLink href="/clasament">Clasament complet</ButtonLink>
        <ButtonLink href="/meciuri" variant="outline">
          Toate meciurile
        </ButtonLink>
      </div>
    </div>
  );
}

function KoLeadCard({ f }: { f: KnockoutFixture }) {
  const live = f.status === "live";
  return (
    <Link
      href={`/eliminatorii/${f.id}`}
      className={`block border bg-bg-2 px-4 py-3 clip-notch transition-colors hover:border-lime ${
        live ? "border-red" : "border-line"
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-ink-dim">
          {f.roundTitle}
        </span>
        <span
          className={`flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
            live ? "text-red" : "text-ink-faint"
          }`}
        >
          {live && <span className="h-1 w-1 animate-live bg-red" />}
          {live
            ? "Live"
            : `${relativeDay(f.kickoff) ?? formatDay(f.kickoff)} · ${formatTime(f.kickoff)}`}
        </span>
      </div>
      <div className="mt-2 space-y-1">
        <span className="flex items-center gap-2">
          <Flag name={f.home.label} size="sm" />
          <span className="truncate font-display text-base font-bold uppercase tracking-tight">
            {f.home.label}
          </span>
        </span>
        <span className="flex items-center gap-2">
          <Flag name={f.away.label} size="sm" />
          <span className="truncate font-display text-base font-bold uppercase tracking-tight">
            {f.away.label}
          </span>
        </span>
      </div>
    </Link>
  );
}

function HeroStat({
  emoji,
  name,
  points,
  href,
  label,
  tone,
}: {
  emoji: string;
  name: string;
  points: number;
  href: string;
  label: string;
  tone: "lider" | "ultim";
}) {
  const labelColor = tone === "lider" ? "text-amber" : "text-penguin";
  const pointsColor = tone === "lider" ? "text-lime" : "text-ink-faint";
  return (
    <Link href={href} className="group block text-left">
      <span
        className={`mb-1 block font-mono text-[9px] font-bold uppercase tracking-[0.18em] ${labelColor}`}
      >
        {label}
      </span>
      <span className="flex items-center gap-2">
        <span className="text-2xl" aria-hidden>
          {emoji}
        </span>
        <span className="leading-tight">
          <span className="block font-display text-lg font-extrabold uppercase tracking-tight group-hover:text-lime">
            {name}
          </span>
          <span className={`block font-mono text-xs ${pointsColor}`}>{points} p</span>
        </span>
      </span>
    </Link>
  );
}
