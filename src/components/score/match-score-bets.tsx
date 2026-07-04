"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { Match, Player } from "@/lib/types";
import {
  addBet,
  hasKickedOff,
  listBets,
  removeBet,
  settle,
  type ScoreBet,
} from "@/lib/score-bets";
import { SectionHeading } from "@/components/ui/panel";
import { PlayerChip } from "@/components/ui/player-chip";
import { flag } from "@/lib/utils/teams";
import { SCORE_BETTING_OPEN } from "@/lib/features";

const INPUT =
  "border border-line-strong bg-bg-2 px-3 py-2.5 font-display text-lg font-bold uppercase tracking-tight text-ink transition-colors clip-chip focus:border-lime";

/** The correct-score pot for ONE match, shown on its detail page:
 *  see everyone's predicted scores + place your own, with settlement once over. */
export function MatchScoreBets({ match, players }: { match: Match; players: Player[] }) {
  const [bets, setBets] = useState<ScoreBet[]>([]);
  const [loaded, setLoaded] = useState(false);
  const humans = useMemo(() => players.filter((p) => !p.is_ai), [players]);

  async function reload() {
    const all = await listBets();
    setBets(all.filter((b) => b.match_id === match.id));
  }
  useEffect(() => {
    let alive = true;
    (async () => {
      const all = await listBets();
      if (alive) {
        setBets(all.filter((b) => b.match_id === match.id));
        setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [match.id]);

  const result = settle(bets, match);
  // Only future (not-yet-started) games are bettable, and only while the
  // correct-score game is open. Live/finished games stay visible (pot + picks)
  // but can no longer be bet on.
  const bettable = SCORE_BETTING_OPEN && !hasKickedOff(match);
  const buyIn = bets.length > 0 ? bets[0].stake : null;
  const taken = new Set(bets.map((b) => b.bettor_slug));
  const available = humans.filter((p) => !taken.has(p.slug));
  const winnerSet = new Set(result.winners.map((w) => w.id));

  const nameOf = (slug: string) => players.find((p) => p.slug === slug)?.name ?? slug;
  const playerOf = (slug: string) => players.find((p) => p.slug === slug);

  // Finished with nobody having bet → nothing worth showing.
  if (loaded && bets.length === 0 && !bettable) return null;
  // Avoid a flash of empty section before the first load resolves.
  if (!loaded && bets.length === 0) return null;

  return (
    <section className="mt-12">
      <SectionHeading
        kicker="Pariu pe scor exact"
        title="Scor corect"
        href="/scor-corect"
        hrefLabel="Toate"
      />
      <p className="mt-2 font-mono text-xs uppercase tracking-wider text-ink-dim">
        Cine nimerește scorul exact ia tot potul
        {buyIn !== null && <> · miză {buyIn} lei</>}
      </p>

      <div className="mt-5 border border-line-strong bg-surface clip-notch">
        {result.status === "won" && (
          <div className="border-b border-line bg-lime/[0.08] px-4 py-3">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-lime">
              Scor final {result.final!.home}-{result.final!.away} · câștigă
            </p>
            <p className="mt-1 font-display text-xl font-bold uppercase tracking-tight">
              {result.winners.map((w) => nameOf(w.bettor_slug)).join(", ")} →{" "}
              <span className="text-lime">{result.perWinner} lei</span>
              {result.winners.length > 1 && <span className="text-ink-dim"> fiecare</span>}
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

        {bets.length > 0 && (
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-line bg-bg-2 px-4 py-3">
            <span className="flex items-baseline gap-2.5">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-faint">
                Pot
              </span>
              <span className="font-mono text-2xl font-bold leading-none tabular text-lime">
                {result.pot} lei
              </span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-dim">
                {bets.length} × {buyIn} lei
              </span>
            </span>
            {result.status === "pending" && (
              <span className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
                {match.status === "live" ? "în desfășurare…" : "așteaptă fluierul final"}
              </span>
            )}
          </div>
        )}

        {bets.length > 0 ? (
          <ul className="divide-y divide-line">
            {bets.map((b) => {
              const won = winnerSet.has(b.id);
              const p = playerOf(b.bettor_slug);
              return (
                <li
                  key={b.id}
                  className={cn("flex items-center gap-3 px-4 py-2.5", won && "bg-lime/[0.05]")}
                >
                  {p && <PlayerChip player={p} size="sm" />}
                  <span className="min-w-0 flex-1 truncate font-display text-base font-bold uppercase tracking-tight">
                    {nameOf(b.bettor_slug)}
                  </span>
                  <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-ink-faint tabular">
                    {b.stake} lei
                  </span>
                  <span className="flex shrink-0 items-center gap-1.5 font-mono text-lg font-bold tabular">
                    <span aria-hidden>{flag(match.home)}</span>
                    <span
                      className={cn(
                        result.status === "pending"
                          ? "text-ink"
                          : won
                            ? "text-lime"
                            : "text-ink-faint line-through"
                      )}
                    >
                      {b.pred_home}-{b.pred_away}
                    </span>
                    <span aria-hidden>{flag(match.away)}</span>
                  </span>
                  {result.status === "pending" && (
                    <button
                      type="button"
                      onClick={async () => {
                        await removeBet(b.id);
                        reload();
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
        ) : (
          <p className="px-4 py-4 font-mono text-sm text-ink-faint">
            Niciun pariu pe scor încă. Pune primul mai jos.
          </p>
        )}

        {bettable && available.length > 0 && (
          <InlineForm match={match} available={available} buyIn={buyIn} onAdded={reload} />
        )}
        {bettable && available.length === 0 && bets.length > 0 && (
          <p className="border-t border-line px-4 py-3 font-mono text-xs uppercase tracking-wider text-ink-dim">
            Toți au pariat la acest meci.
          </p>
        )}
      </div>
    </section>
  );
}

function InlineForm({
  match,
  available,
  buyIn,
  onAdded,
}: {
  match: Match;
  available: Player[];
  buyIn: number | null;
  onAdded: () => void;
}) {
  const [bettor, setBettor] = useState("");
  const [stake, setStake] = useState("");
  const [home, setHome] = useState("");
  const [away, setAway] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    if (hasKickedOff(match))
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
      match_id: match.id,
      bettor_slug: bettor,
      stake: s,
      pred_home: ph,
      pred_away: pa,
    });
    setBusy(false);
    if (!res.ok) return setError(res.error ?? "Eroare.");
    setBettor("");
    setHome("");
    setAway("");
    if (buyIn === null) setStake("");
    onAdded();
  }

  return (
    <div className="border-t border-line p-4">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
        Pune un pariu
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-[8rem] flex-1 flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
            Cine ești
          </span>
          <select
            value={bettor}
            onChange={(e) => setBettor(e.target.value)}
            className={cn(INPUT, "appearance-none")}
          >
            <option value="">— alege —</option>
            {available.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">Scor</span>
          <span className="flex items-center gap-2">
            <span className="text-xl leading-none" aria-hidden>
              {flag(match.home)}
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={home}
              onChange={(e) => setHome(e.target.value)}
              aria-label={`goluri ${match.home}`}
              className={cn(INPUT, "w-14 text-center")}
            />
            <span className="font-display text-2xl font-black text-ink-faint">–</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={away}
              onChange={(e) => setAway(e.target.value)}
              aria-label={`goluri ${match.away}`}
              className={cn(INPUT, "w-14 text-center")}
            />
            <span className="text-xl leading-none" aria-hidden>
              {flag(match.away)}
            </span>
          </span>
        </label>

        {buyIn === null && (
          <label className="flex flex-col gap-1">
            <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
              Miza (lei)
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={stake}
              onChange={(e) => setStake(e.target.value)}
              placeholder="ex. 5"
              className={cn(INPUT, "w-24")}
            />
          </label>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={busy}
          className="border border-lime bg-lime px-5 py-2.5 font-display text-lg font-bold uppercase tracking-wide text-on-lime transition-opacity clip-chip hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "…" : "Pune pariul"}
        </button>
      </div>
      {error && <p className="mt-3 font-mono text-xs uppercase tracking-wider text-red">{error}</p>}
    </div>
  );
}
