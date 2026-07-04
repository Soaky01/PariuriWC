"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { Stage, StandingRow } from "@/lib/types";
import { STAGE_LABEL } from "@/lib/dal/standings";
import { StandingRowItem } from "./standing-row";

export type BoardRow = StandingRow & {
  delta?: number;
  spark?: number[];
  stages?: Record<string, number>;
};

const SORTS = [
  { key: "puncte", label: "Puncte" },
  { key: "acuratete", label: "Acuratețe" },
  { key: "serie", label: "Serie" },
] as const;

type SortKey = (typeof SORTS)[number]["key"];
type Mode = SortKey | "live";

const chip = (active: boolean) =>
  cn(
    "border px-3.5 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors clip-chip",
    active
      ? "border-lime bg-lime text-on-lime"
      : "border-line-strong bg-surface text-ink-dim hover:border-lime hover:text-ink"
  );

export function ClasamentBoard({
  rows,
  projected,
  stageKeys = [],
}: {
  rows: BoardRow[];
  projected?: BoardRow[];
  stageKeys?: Stage[];
}) {
  const [phase, setPhase] = useState<"total" | Stage>("total");
  const [mode, setMode] = useState<Mode>("puncte");
  const maxPoints = Math.max(1, ...rows.map((r) => r.points));

  const live = phase === "total" && mode === "live" && projected;

  // Per-phase ranking: score = that stage's points, re-ranked.
  const phaseRows = useMemo(() => {
    if (phase === "total") return null;
    const mapped = rows.map((r) => ({ ...r, points: r.stages?.[phase] ?? 0 }));
    mapped.sort(
      (a, b) => b.points - a.points || a.player.name.localeCompare(b.player.name, "ro")
    );
    mapped.forEach((r, i) => {
      r.rank = i > 0 && mapped[i - 1].points === r.points ? mapped[i - 1].rank : i + 1;
    });
    return mapped;
  }, [rows, phase]);

  const totalSorted = useMemo(() => {
    if (mode === "live" && projected) return projected;
    const copy = [...rows];
    if (mode === "acuratete")
      copy.sort((a, b) => b.accuracy - a.accuracy || b.points - a.points);
    else if (mode === "serie")
      copy.sort((a, b) => b.streak - a.streak || b.bestStreak - a.bestStreak || b.points - a.points);
    return copy;
  }, [rows, projected, mode]);

  const shown = phaseRows ?? totalSorted;

  return (
    <div>
      {/* phase tabs */}
      {stageKeys.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => setPhase("total")} className={chip(phase === "total")}>
            Total
          </button>
          {stageKeys.map((s) => (
            <button key={s} type="button" onClick={() => setPhase(s)} className={chip(phase === s)}>
              {STAGE_LABEL[s]}
            </button>
          ))}
        </div>
      )}

      {/* sort (only in Total view) */}
      {phase === "total" && (
        <div className="mb-4 flex flex-wrap gap-2">
          {SORTS.map((opt) => (
            <button key={opt.key} type="button" onClick={() => setMode(opt.key)} className={chip(mode === opt.key)}>
              {opt.label}
            </button>
          ))}
          {projected && (
            <button
              type="button"
              onClick={() => setMode("live")}
              className={cn(
                "inline-flex items-center gap-1.5 border px-3.5 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors clip-chip",
                mode === "live"
                  ? "border-red bg-red text-bg"
                  : "border-red/60 bg-red/10 text-red hover:bg-red/20"
              )}
            >
              <span className="h-1.5 w-1.5 animate-live bg-current" aria-hidden />
              Dacă se termină acum
            </button>
          )}
        </div>
      )}

      {phase !== "total" && (
        <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-ink-dim">
          Clasament doar din {STAGE_LABEL[phase].toLowerCase()}
        </p>
      )}
      {live && (
        <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-red">
          Clasament proiectat cu scorul de pe teren chiar acum
        </p>
      )}

      <div className="divide-y divide-line border border-line-strong bg-surface clip-notch">
        {shown.map((row) => (
          <StandingRowItem
            key={row.player.slug}
            row={row}
            maxPoints={maxPoints}
            compact={phase !== "total"}
            spark={row.spark}
            stageBreakdown={row.stages}
            stageKeys={phase === "total" ? stageKeys : []}
            showMovement={phase === "total" && (mode === "puncte" || mode === "live")}
            movementTone={mode === "live" ? "live" : "default"}
          />
        ))}
      </div>
    </div>
  );
}
