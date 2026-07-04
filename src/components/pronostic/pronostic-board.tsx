"use client";

import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { Match, Pick, Player } from "@/lib/types";
import { koEnabled, listKoPicks, setKoPick, clearKoPick, type KoPick } from "@/lib/ko-picks";
import { ConsensusBar } from "@/components/ui/consensus-bar";
import { OutcomeTag } from "@/components/ui/pick";
import { flag } from "@/lib/utils/teams";
import { formatDay, formatTime, relativeDay } from "@/lib/utils/format";

const OPTIONS: { key: Pick; label: string; active: string }[] = [
  { key: "1", label: "Gazde", active: "border-lime bg-lime text-on-lime" },
  { key: "X", label: "Egal", active: "border-ink-dim bg-ink-dim text-bg" },
  { key: "2", label: "Oaspeți", active: "border-amber bg-amber text-on-amber" },
];

function locked(m: Match): boolean {
  if (m.status !== "scheduled") return true;
  return m.kickoff_at ? new Date(m.kickoff_at).getTime() <= Date.now() : false;
}

export function PronosticBoard({ matches, players }: { matches: Match[]; players: Player[] }) {
  const humans = useMemo(() => players.filter((p) => !p.is_ai), [players]);
  const [me, setMe] = useState("");
  const [picks, setPicks] = useState<KoPick[]>([]);
  const [busy, setBusy] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const p = await listKoPicks();
      if (alive) setPicks(p);
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!koEnabled) {
    return (
      <p className="border border-amber/40 bg-amber/[0.07] px-4 py-3 font-mono text-xs uppercase tracking-wider text-amber clip-chip">
        ⚠ Pronosticurile au nevoie de Supabase configurat ca să fie salvate și să conteze în
        clasament.
      </p>
    );
  }

  const myPick = (mid: number): Pick | null =>
    picks.find((p) => p.player_slug === me && p.match_id === mid)?.pick ?? null;

  const consensus = (mid: number) => {
    const counts: Record<Pick, number> = { "1": 0, X: 0, "2": 0 };
    let total = 0;
    for (const p of picks) {
      if (p.match_id === mid) {
        counts[p.pick]++;
        total++;
      }
    }
    return { counts, total };
  };

  async function choose(m: Match, opt: Pick) {
    if (!me || locked(m)) return;
    const current = myPick(m.id);
    setBusy(m.id);
    // optimistic
    setPicks((prev) => {
      const rest = prev.filter((p) => !(p.match_id === m.id && p.player_slug === me));
      return current === opt ? rest : [...rest, { match_id: m.id, player_slug: me, pick: opt }];
    });
    if (current === opt) await clearKoPick(m.id, me);
    else await setKoPick(m.id, me, opt);
    setPicks(await listKoPicks());
    setBusy(null);
  }

  const mine = me ? picks.filter((p) => p.player_slug === me).length : 0;

  return (
    <div className="space-y-6">
      {/* who are you */}
      <div className="flex flex-col gap-1.5">
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
          Cine ești
        </span>
        <span className="relative block max-w-xs">
          <select
            value={me}
            onChange={(e) => setMe(e.target.value)}
            className="w-full appearance-none border border-line-strong bg-bg-2 px-3 py-2.5 pr-9 font-display text-lg font-bold uppercase tracking-tight text-lime transition-colors clip-chip focus:border-lime"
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
          <span className="font-mono text-[11px] uppercase tracking-wider text-ink-dim">
            {mine}/{matches.length} pronosticuri puse
          </span>
        )}
      </div>

      {/* matches */}
      <div className="space-y-3">
        {matches.map((m) => {
          const mine = myPick(m.id);
          const isLocked = locked(m);
          const cons = consensus(m.id);
          const rel = relativeDay(m.kickoff_at);
          return (
            <div key={m.id} className="border border-line-strong bg-surface p-4 clip-notch">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2 font-display text-lg font-bold uppercase tracking-tight">
                  <span aria-hidden>{flag(m.home)}</span>
                  <span className="truncate">{m.home}</span>
                  <span className="px-1 font-mono text-ink-faint">
                    {m.status === "finished" ? `${m.home_goals}-${m.away_goals}` : "v"}
                  </span>
                  <span className="truncate text-ink-dim">{m.away}</span>
                  <span aria-hidden>{flag(m.away)}</span>
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                  {rel ? <span className="text-amber">{rel} · </span> : null}
                  {formatDay(m.kickoff_at)} {formatTime(m.kickoff_at)}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {OPTIONS.map((o) => {
                  const isMine = mine === o.key;
                  const isOutcome = m.outcome === o.key;
                  return (
                    <button
                      key={o.key}
                      type="button"
                      disabled={isLocked || !me || busy === m.id}
                      onClick={() => choose(m, o.key)}
                      className={cn(
                        "flex flex-col items-center gap-0.5 border px-2 py-2.5 transition-colors clip-chip",
                        isMine
                          ? o.active
                          : "border-line-strong bg-bg-2 text-ink-dim hover:border-lime hover:text-ink",
                        (isLocked || !me) && !isMine && "opacity-45",
                        isLocked && isOutcome && "ring-1 ring-lime"
                      )}
                    >
                      <span className="font-mono text-lg font-bold tabular">{o.key}</span>
                      <span className="font-mono text-[9px] uppercase tracking-wider">{o.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                {cons.total > 0 ? (
                  <ConsensusBar
                    className="min-w-0 flex-1"
                    counts={cons.counts}
                    total={cons.total}
                    outcome={m.outcome}
                  />
                ) : (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                    Niciun pronostic încă
                  </span>
                )}
                {isLocked && m.outcome && <OutcomeTag outcome={m.outcome} />}
              </div>
            </div>
          );
        })}
      </div>

      {!me && (
        <p className="font-mono text-xs uppercase tracking-wider text-ink-dim">
          Alege cine ești ca să pui pronosticuri.
        </p>
      )}
    </div>
  );
}
