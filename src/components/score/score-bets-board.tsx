"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { Match, Player } from "@/lib/types";
import {
  addBet,
  betsShared,
  hasKickedOff,
  listBets,
  removeBet,
  settle,
  type ScoreBet,
} from "@/lib/score-bets";
import { PlayerChip } from "@/components/ui/player-chip";
import { flag } from "@/lib/utils/teams";
import { formatTime, relativeDay, formatDay } from "@/lib/utils/format";
import { SCORE_BETTING_OPEN } from "@/lib/features";

export function ScoreBetsBoard({ matches, players }: { matches: Match[]; players: Player[] }) {
  const [bets, setBets] = useState<ScoreBet[]>([]);
  const [loaded, setLoaded] = useState(false);

  const humans = useMemo(() => players.filter((p) => !p.is_ai), [players]);
  const matchById = useMemo(() => new Map(matches.map((m) => [m.id, m])), [matches]);

  const betsByMatch = useMemo(() => {
    const map = new Map<number, ScoreBet[]>();
    for (const b of bets) {
      if (!map.has(b.match_id)) map.set(b.match_id, []);
      map.get(b.match_id)!.push(b);
    }
    return map;
  }, [bets]);

  // Games you can still bet on: only ones that haven't kicked off yet, soonest
  // first. Live and finished games are excluded; bets close at kickoff.
  const bettable = useMemo(
    () =>
      matches
        .filter((m) => !hasKickedOff(m))
        .sort((a, b) => ((a.kickoff_at ?? "") < (b.kickoff_at ?? "") ? -1 : 1)),
    [matches]
  );

  // Games that have bets, for the pots list: live → pending → settled (recent first).
  const potMatches = useMemo(() => {
    const ids = [...betsByMatch.keys()].map((id) => matchById.get(id)).filter(Boolean) as Match[];
    const rank = (m: Match) => (m.status === "live" ? 0 : m.status === "scheduled" ? 1 : 2);
    return ids.sort((a, b) => {
      if (rank(a) !== rank(b)) return rank(a) - rank(b);
      const dir = a.status === "finished" ? 1 : -1; // finished: most recent first
      return (a.kickoff_at ?? "") < (b.kickoff_at ?? "") ? dir : -dir;
    });
  }, [betsByMatch, matchById]);

  async function reload() {
    setBets(await listBets());
    setLoaded(true);
  }
  useEffect(() => {
    let alive = true;
    (async () => {
      const data = await listBets();
      if (alive) {
        setBets(data);
        setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="space-y-10">
      {!betsShared && (
        <p className="border border-amber/40 bg-amber/[0.07] px-4 py-3 font-mono text-xs uppercase tracking-wider text-amber clip-chip">
          ⚠ Pariurile se salvează doar pe acest dispozitiv. Conectează Supabase ca să le vadă toți.
        </p>
      )}

      {SCORE_BETTING_OPEN ? (
        <BetForm
          bettable={bettable}
          humans={humans}
          betsByMatch={betsByMatch}
          onAdded={reload}
        />
      ) : (
        <p className="border border-line-strong bg-surface px-4 py-5 text-center font-mono text-sm uppercase tracking-wider text-ink-dim clip-notch">
          🔒 Pariurile la scor corect sunt închise.
        </p>
      )}

      <section>
        <p className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ink-dim">
          Pariurile la scor {loaded ? `· ${potMatches.length}` : ""}
        </p>
        {loaded && potMatches.length === 0 && (
          <p className="font-mono text-sm text-ink-faint">
            Niciun pariu încă. Pune primul mai sus.
          </p>
        )}
        <div className="space-y-4">
          {potMatches.map((m) => (
            <PotCard
              key={m.id}
              match={m}
              bets={betsByMatch.get(m.id) ?? []}
              players={players}
              onRemoved={reload}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function matchLabel(m: Match): string {
  const when =
    m.status === "live"
      ? "🔴 LIVE"
      : `${relativeDay(m.kickoff_at) ?? formatDay(m.kickoff_at)} ${formatTime(m.kickoff_at)}`;
  return `${when} · ${m.home}–${m.away}`;
}

const INPUT =
  "border border-line-strong bg-bg-2 px-3 py-2.5 font-display text-lg font-bold uppercase tracking-tight text-ink transition-colors clip-chip focus:border-lime";

function BetForm({
  bettable,
  humans,
  betsByMatch,
  onAdded,
}: {
  bettable: Match[];
  humans: Player[];
  betsByMatch: Map<number, ScoreBet[]>;
  onAdded: () => void;
}) {
  const [matchId, setMatchId] = useState<number | "">("");
  const [bettor, setBettor] = useState("");
  const [stake, setStake] = useState("");
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selMatch = matchId === "" ? null : bettable.find((m) => m.id === matchId) ?? null;
  const existing = matchId === "" ? [] : betsByMatch.get(matchId) ?? [];
  const buyIn = existing.length > 0 ? existing[0].stake : null; // same buy-in per game
  const taken = new Set(existing.map((b) => b.bettor_slug));
  const available = humans.filter((p) => !taken.has(p.slug));

  function reset(keepMatch: boolean) {
    if (!keepMatch) setMatchId("");
    setBettor("");
    setHome("");
    setAway("");
    if (buyIn === null) setStake("");
  }

  async function submit() {
    setError(null);
    if (matchId === "") return setError("Alege un meci.");
    if (!selMatch || hasKickedOff(selMatch))
      return setError("Meciul a început — pariurile s-au închis.");
    if (!bettor) return setError("Alege cine ești.");
    const s = buyIn ?? Number(stake);
    if (!Number.isFinite(s) || s <= 0) return setError("Miza trebuie să fie > 0.");
    const ph = Number(home);
    const pa = Number(away);
    if (![ph, pa].every((n) => Number.isInteger(n) && n >= 0 && n <= 30))
      return setError("Scor invalid.");

    setBusy(true);
    const res = await addBet({
      match_id: matchId,
      bettor_slug: bettor,
      stake: s,
      pred_home: ph,
      pred_away: pa,
    });
    setBusy(false);
    if (!res.ok) return setError(res.error ?? "Eroare.");
    reset(true);
    onAdded();
  }

  return (
    <section className="border border-line-strong bg-surface p-5 clip-notch sm:p-6">
      <p className="mb-4 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-lime">
        Pune un pariu
      </p>

      <div className="grid gap-3.5 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">Meci</span>
          <span className="relative block">
            <select
              value={matchId}
              onChange={(e) => {
                setMatchId(e.target.value ? Number(e.target.value) : "");
                setBettor("");
              }}
              className={cn(INPUT, "w-full appearance-none pr-9")}
            >
              <option value="">— alege —</option>
              {bettable.map((m) => (
                <option key={m.id} value={m.id}>
                  {matchLabel(m)}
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
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            Cine ești
          </span>
          <span className="relative block">
            <select
              value={bettor}
              onChange={(e) => setBettor(e.target.value)}
              disabled={matchId === ""}
              className={cn(INPUT, "w-full appearance-none pr-9 disabled:opacity-40")}
            >
              <option value="">{matchId === "" ? "alege meciul întâi" : "— alege —"}</option>
              {available.map((p) => (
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
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            Miza (lei)
          </span>
          {buyIn !== null ? (
            <span className={cn(INPUT, "flex items-center text-lime")}>
              {buyIn} lei · fixă
            </span>
          ) : (
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              placeholder="ex. 5"
              className={cn(INPUT, "w-full")}
            />
          )}
        </label>

        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            Scor prezis
          </span>
          <span className="flex items-center justify-center gap-2.5 py-1">
            {selMatch && (
              <span className="text-2xl leading-none" aria-hidden>
                {flag(selMatch.home)}
              </span>
            )}
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={home}
              onChange={(e) => setHome(e.target.value)}
              placeholder="0"
              aria-label={selMatch ? `goluri ${selMatch.home}` : "goluri gazde"}
              className={cn(INPUT, "w-16 text-center")}
            />
            <span className="font-display text-2xl font-black text-ink-faint">–</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={away}
              onChange={(e) => setAway(e.target.value)}
              placeholder="0"
              aria-label={selMatch ? `goluri ${selMatch.away}` : "goluri oaspeți"}
              className={cn(INPUT, "w-16 text-center")}
            />
            {selMatch && (
              <span className="text-2xl leading-none" aria-hidden>
                {flag(selMatch.away)}
              </span>
            )}
          </span>
        </label>
      </div>

      {matchId !== "" && available.length === 0 && (
        <p className="mt-3 font-mono text-xs uppercase tracking-wider text-ink-dim">
          Toți au pariat deja la acest meci.
        </p>
      )}
      {error && (
        <p className="mt-3 font-mono text-xs uppercase tracking-wider text-red">{error}</p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={busy}
        className="mt-5 w-full border border-lime bg-lime px-4 py-3 font-display text-lg font-bold uppercase tracking-wide text-on-lime transition-opacity clip-chip hover:opacity-90 disabled:opacity-50 sm:w-auto sm:px-8"
      >
        {busy ? "Se pune…" : "Pune pariul"}
      </button>
    </section>
  );
}

function PotCard({
  match,
  bets,
  players,
  onRemoved,
}: {
  match: Match;
  bets: ScoreBet[];
  players: Player[];
  onRemoved: () => void;
}) {
  const result = settle(bets, match);
  const nameOf = (slug: string) =>
    players.find((p) => p.slug === slug)?.name ?? slug;
  const playerOf = (slug: string) => players.find((p) => p.slug === slug);
  const buyIn = bets[0]?.stake ?? 0;
  const winnerSet = new Set(result.winners.map((w) => w.id));

  return (
    <div className="border border-line-strong bg-surface clip-notch">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-bg-2 px-4 py-3">
        <Link
          href={match.stage === "group" ? `/meci/${match.id}` : `/eliminatorii/${match.id}`}
          className="flex min-w-0 items-center gap-2 font-display text-lg font-bold uppercase tracking-tight hover:text-lime"
        >
          <span aria-hidden>{flag(match.home)}</span>
          <span className="truncate">{match.home}</span>
          <span className="px-1 font-mono text-ink-faint">
            {match.status === "finished" ? `${match.home_goals}-${match.away_goals}` : "v"}
          </span>
          <span className="truncate text-ink-dim">{match.away}</span>
          <span aria-hidden>{flag(match.away)}</span>
        </Link>
        <span className="flex shrink-0 items-baseline gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
            Pot
          </span>
          <span className="font-mono text-xl font-bold leading-none tabular text-lime">
            {result.pot} lei
          </span>
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-dim">
            {bets.length} × {buyIn} lei
          </span>
        </span>
      </div>

      {/* settlement banner */}
      {result.status === "won" && (
        <div className="border-b border-line bg-lime/[0.08] px-4 py-3">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-lime">
            Scor final {result.final!.home}-{result.final!.away} · câștigă
          </p>
          <p className="mt-1 font-display text-xl font-bold uppercase tracking-tight">
            {result.winners.map((w) => nameOf(w.bettor_slug)).join(", ")} →{" "}
            <span className="text-lime">{result.perWinner} lei</span>
            {result.winners.length > 1 && (
              <span className="text-ink-dim"> fiecare</span>
            )}
          </p>
        </div>
      )}
      {result.status === "void" && (
        <div className="border-b border-line bg-bg-2 px-4 py-3">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-ink-dim">
            Scor final {result.final!.home}-{result.final!.away}
          </p>
          <p className="mt-1 font-display text-lg font-bold uppercase tracking-tight text-ink-dim">
            Nimeni n-a nimerit — banii se întorc.
          </p>
        </div>
      )}

      {/* bets */}
      <ul className="divide-y divide-line">
        {bets.map((b) => {
          const won = winnerSet.has(b.id);
          const p = playerOf(b.bettor_slug);
          return (
            <li
              key={b.id}
              className={cn(
                "flex items-center gap-3 px-4 py-2.5",
                won && "bg-lime/[0.05]"
              )}
            >
              {p && <PlayerChip player={p} size="sm" />}
              <span className="min-w-0 flex-1 truncate font-display text-base font-bold uppercase tracking-tight">
                {nameOf(b.bettor_slug)}
              </span>
              <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-ink-faint tabular">
                {b.stake} lei
              </span>
              <span
                className={cn(
                  "w-12 shrink-0 text-right font-mono text-lg font-bold tabular",
                  result.status === "pending"
                    ? "text-ink"
                    : won
                      ? "text-lime"
                      : "text-ink-faint line-through"
                )}
              >
                {b.pred_home}-{b.pred_away}
              </span>
              {result.status === "pending" && (
                <button
                  type="button"
                  onClick={async () => {
                    await removeBet(b.id);
                    onRemoved();
                  }}
                  aria-label={`Șterge pariul lui ${nameOf(b.bettor_slug)}`}
                  className="font-mono text-xs text-ink-faint transition-colors hover:text-red"
                >
                  ✕
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {result.status === "pending" && (
        <p className="px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          {match.status === "live" ? "În desfășurare…" : "Așteaptă fluierul final"}
        </p>
      )}
    </div>
  );
}
