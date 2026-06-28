import type { Metadata } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import {
  fetchKnockout,
  type KnockoutMatch,
  type KnockoutRound,
  type KnockoutRoundKey,
  type KnockoutTeam,
} from "@/lib/providers/espn-knockout";
import { Flag } from "@/components/ui/flag";
import { teamSlug, teamNameFromSlug } from "@/lib/utils/teams";
import { formatDay, formatTime } from "@/lib/utils/format";

export const revalidate = 300;
export const metadata: Metadata = { title: "Eliminatorii — CM 2026 × Ciucu" };

// Bracket topology (FIFA 2026), as the seed order top→bottom per column so that
// adjacent pairs feed the next round. Numbers are the official match index in
// each round (= ESPN events sorted by id). Verified against ESPN slot labels.
const ORDER = {
  left: {
    "round-of-32": [1, 3, 4, 6, 11, 12, 9, 10],
    "round-of-16": [1, 2, 5, 6],
    quarterfinals: [1, 2],
    semifinals: [1],
  },
  right: {
    "round-of-32": [2, 5, 7, 8, 13, 15, 14, 16],
    "round-of-16": [3, 4, 7, 8],
    quarterfinals: [3, 4],
    semifinals: [2],
  },
} as const;

const COLS: { key: KnockoutRoundKey; label: string }[] = [
  { key: "round-of-32", label: "16-imi" },
  { key: "round-of-16", label: "Optimi" },
  { key: "quarterfinals", label: "Sferturi" },
  { key: "semifinals", label: "Semifinale" },
];

function bySeq(rounds: KnockoutRound[]) {
  const map = new Map<KnockoutRoundKey, KnockoutMatch[]>();
  for (const r of rounds) {
    map.set(r.key, [...r.matches].sort((a, b) => a.id - b.id));
  }
  return map;
}

export default async function EliminatoriiPage() {
  const rounds = await fetchKnockout({ revalidate: 300 });
  const seq = bySeq(rounds);

  const counts: Record<string, number> = {
    "round-of-32": 16,
    "round-of-16": 8,
    quarterfinals: 4,
    semifinals: 2,
    final: 1,
  };
  const complete = Object.entries(counts).every(
    ([k, n]) => (seq.get(k as KnockoutRoundKey)?.length ?? 0) >= n
  );

  const final = seq.get("final")?.[0] ?? null;
  const third = seq.get("3rd-place-match")?.[0] ?? null;
  const champion = final ? winnerOf(final) : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="border-b border-line-strong pb-6 text-center">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.34em] text-lime">
          Drumul spre trofeu
        </p>
        <h1 className="mt-2 font-display text-6xl font-black uppercase leading-[0.85] tracking-tight sm:text-8xl">
          Eliminatorii
        </h1>
        <p className="mt-3 font-mono text-xs uppercase tracking-wider text-ink-dim sm:text-sm">
          32 de echipe · 6 runde · un singur trofeu
        </p>
        <Link
          href="/pronostic"
          className="mt-4 inline-flex items-center gap-2 border border-lime bg-lime px-4 py-2 font-display text-base font-bold uppercase tracking-wide text-on-lime transition-opacity clip-chip hover:opacity-90"
        >
          Pune-ți pronosticul <span aria-hidden>→</span>
        </Link>
      </header>

      {rounds.length === 0 ? (
        <p className="mt-10 text-center font-mono text-sm text-ink-faint">
          Programul fazei eliminatorii nu este disponibil momentan.
        </p>
      ) : complete ? (
        <>
          <ChampionBanner champion={champion} />
          <p className="mt-4 text-center font-mono text-[11px] uppercase tracking-wider text-ink-faint sm:hidden">
            ↔ glisează tabloul
          </p>
          <div className="-mx-4 mt-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
            <div className="chalk-grid mx-auto w-fit min-w-[64rem] rounded-sm p-4">
              <div className="ko-bracket animate-rise">
                {/* left half: flows inward (→) */}
                <div className="ko-half ko-half--left">
                  {COLS.map((c) => (
                    <Column
                      key={`l-${c.key}`}
                      label={c.label}
                      matches={ORDER.left[c.key as keyof typeof ORDER.left].map(
                        (n) => seq.get(c.key)?.[n - 1] ?? null
                      )}
                      feed={c.key !== "semifinals"}
                    />
                  ))}
                </div>

                {/* center: the final, vertically centered between both semifinals */}
                <div className="ko-center">
                  <CenterLabel />
                  <div className="ko-finalwrap">
                    {final && (
                      <div className="ko-final">
                        <FinalCard m={final} />
                      </div>
                    )}
                  </div>
                </div>

                {/* right half: mirrored, flows inward (←) */}
                <div className="ko-half ko-half--right">
                  {COLS.map((c) => (
                    <Column
                      key={`r-${c.key}`}
                      label={c.label}
                      matches={ORDER.right[c.key as keyof typeof ORDER.right].map(
                        (n) => seq.get(c.key)?.[n - 1] ?? null
                      )}
                      feed={c.key !== "semifinals"}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          {third && (
            <div className="mx-auto mt-8 max-w-sm">
              <p className="mb-2 text-center font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-penguin">
                🥉 Finala mică · locul 3
              </p>
              <MatchCardChrome m={third} tone="bronze" />
            </div>
          )}

          <p className="mt-8 text-center font-mono text-[11px] uppercase tracking-wider text-ink-faint">
            Sloturile se completează pe măsură ce se decid grupele.
          </p>
        </>
      ) : (
        <FallbackTiers rounds={rounds} />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* bracket pieces                                                      */
/* ------------------------------------------------------------------ */

function Column({
  label,
  matches,
  feed,
}: {
  label: string;
  matches: (KnockoutMatch | null)[];
  feed: boolean;
}) {
  return (
    <div className="ko-colwrap">
      <div className="ko-collabel mb-3 font-display text-xs font-black uppercase tracking-[0.18em] text-ink-dim">
        {label}
      </div>
      <div className={cn("ko-col", feed && "ko-feed")}>
        {matches.map((m, i) => (
          <div key={m?.id ?? `empty-${i}`} className="ko-cell">
            {m ? <MatchCardChrome m={m} /> : <EmptyCard />}
          </div>
        ))}
      </div>
    </div>
  );
}

// Same height as the column labels so the final lines up with the semifinals.
function CenterLabel() {
  return (
    <div className="ko-collabel mb-3 text-center font-display text-xs font-black uppercase tracking-[0.18em] text-amber">
      Finala
    </div>
  );
}

function ChampionBanner({ champion }: { champion: KnockoutTeam | null }) {
  return (
    <div className="mt-6 flex flex-col items-center">
      <div className="flex items-center gap-3 border border-amber/50 bg-amber/[0.06] px-5 py-2.5 shadow-hard clip-notch">
        <span className="text-2xl leading-none" aria-hidden>
          🏆
        </span>
        <div className="text-left">
          <p className="font-mono text-[9px] font-bold uppercase tracking-[0.22em] text-amber">
            Campioană
          </p>
          {champion?.isReal ? (
            <p className="flex items-center gap-1.5 font-display text-xl font-black uppercase tracking-tight">
              <Flag name={champion.label} size="sm" />
              {champion.label}
            </p>
          ) : (
            <p className="font-display text-xl font-black uppercase tracking-tight text-ink-faint">
              Se decide pe teren
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function KoTeamRow({ t, played }: { t: KnockoutTeam; played: boolean }) {
  const score = (
    <span
      className={cn(
        "ml-auto shrink-0 pl-1 font-mono text-sm font-bold tabular",
        played ? (t.winner ? "text-lime" : "text-ink-dim") : "text-ink-faint"
      )}
    >
      {played && t.score !== null ? t.score : "–"}
    </span>
  );

  if (t.isReal) {
    const known = teamNameFromSlug(teamSlug(t.label));
    const body = (
      <>
        <Flag name={t.label} size="xs" />
        <span
          className={cn(
            "truncate font-display text-[13px] font-bold uppercase tracking-tight",
            t.winner ? "text-ink" : "text-ink-dim"
          )}
        >
          {t.label}
        </span>
        {score}
      </>
    );
    return (
      <div className="flex items-center gap-1.5">
        {known ? (
          <Link
            href={`/echipa/${teamSlug(t.label)}`}
            className="flex min-w-0 flex-1 items-center gap-1.5 transition-colors hover:text-lime"
          >
            {body}
          </Link>
        ) : (
          body
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-ink-faint">
      <span className="grid h-3.5 w-5 shrink-0 place-items-center border border-line font-mono text-[8px]">
        ?
      </span>
      <span className="truncate font-mono text-[10px] uppercase italic tracking-wider">
        {t.label}
      </span>
      {score}
    </div>
  );
}

function MatchCardChrome({
  m,
  tone = "default",
}: {
  m: KnockoutMatch;
  tone?: "default" | "bronze";
}) {
  const played = m.status !== "scheduled";
  const live = m.status === "live";
  const detailHref = m.home.isReal && m.away.isReal ? `/eliminatorii/${m.id}` : null;
  const headerInner = (
    <>
      <span className="truncate font-mono text-[9px] uppercase tracking-wider text-ink-faint">
        {formatDay(m.kickoff)}
      </span>
      <span
        className={cn(
          "flex shrink-0 items-center gap-1 font-mono text-[9px] font-bold uppercase tracking-wider",
          live ? "text-red" : "text-ink-dim"
        )}
      >
        {live && <span className="h-1 w-1 animate-live bg-red" />}
        {live ? "Live" : detailHref ? "Detalii →" : formatTime(m.kickoff)}
      </span>
    </>
  );
  return (
    <div
      className={cn(
        "ko-card border bg-surface clip-notch",
        live
          ? "border-red"
          : tone === "bronze"
            ? "border-penguin/50"
            : "border-line-strong"
      )}
    >
      {detailHref ? (
        <Link
          href={detailHref}
          className="flex items-center justify-between border-b border-line bg-bg-2 px-2 py-1 transition-colors hover:bg-surface-2 hover:text-lime"
        >
          {headerInner}
        </Link>
      ) : (
        <div className="flex items-center justify-between border-b border-line bg-bg-2 px-2 py-1">
          {headerInner}
        </div>
      )}
      <div className="space-y-1 px-2 py-1.5">
        <KoTeamRow t={m.home} played={played} />
        <KoTeamRow t={m.away} played={played} />
      </div>
    </div>
  );
}

function FinalCard({ m }: { m: KnockoutMatch }) {
  const played = m.status !== "scheduled";
  return (
    <div className="ko-card w-full border-2 border-amber/60 bg-surface shadow-hard clip-notch">
      <div className="flex items-center justify-between border-b border-amber/30 bg-amber/[0.08] px-2.5 py-1">
        <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-amber">
          {formatDay(m.kickoff)}
        </span>
        <span className="font-mono text-[9px] font-bold uppercase tracking-wider text-amber">
          {formatTime(m.kickoff)}
        </span>
      </div>
      <div className="space-y-1.5 px-2.5 py-2">
        <KoTeamRow t={m.home} played={played} />
        <KoTeamRow t={m.away} played={played} />
      </div>
      {m.venue && (
        <p className="flex items-center gap-1 truncate border-t border-line px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-ink-faint">
          <span aria-hidden>📍</span>
          <span className="truncate">{m.venue}</span>
        </p>
      )}
    </div>
  );
}

function EmptyCard() {
  return (
    <div className="ko-card border border-dashed border-line bg-bg-2/40 px-2 py-3 text-center font-mono text-[9px] uppercase tracking-wider text-ink-faint clip-notch">
      —
    </div>
  );
}

function winnerOf(m: KnockoutMatch): KnockoutTeam | null {
  if (m.home.winner) return m.home;
  if (m.away.winner) return m.away;
  return null;
}

/* ------------------------------------------------------------------ */
/* fallback: simple stacked tiers if ESPN structure is incomplete      */
/* ------------------------------------------------------------------ */

function FallbackTiers({ rounds }: { rounds: KnockoutRound[] }) {
  return (
    <div className="mt-8 space-y-10">
      {rounds.map((r) => (
        <section key={r.key}>
          <h2 className="border-b border-line pb-2 font-display text-3xl font-black uppercase tracking-tight">
            {r.title}
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {r.matches.map((m) => (
              <MatchCardChrome key={m.id} m={m} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
