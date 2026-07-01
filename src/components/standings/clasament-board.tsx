"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { StandingRow } from "@/lib/types";
import { StandingRowItem } from "./standing-row";

export type BoardRow = StandingRow & { delta?: number; spark?: number[] };

const SORTS = [
  { key: "puncte", label: "Puncte" },
  { key: "acuratete", label: "Acuratețe" },
  { key: "serie", label: "Serie" },
] as const;

type SortKey = (typeof SORTS)[number]["key"];
type Mode = SortKey | "live";

export function ClasamentBoard({
  rows,
  projected,
}: {
  rows: BoardRow[];
  projected?: BoardRow[];
}) {
  // Default to the live projection whenever a match is in play, so the board is
  // a dynamic scoreboard by default and quietly reverts once nothing is live.
  const [mode, setMode] = useState<Mode>(projected ? "live" : "puncte");

  const live = mode === "live" && projected;

  const sorted = useMemo(() => {
    if (mode === "live" && projected) return projected; // already rank-sorted
    const copy = [...rows];
    if (mode === "acuratete")
      copy.sort((a, b) => b.accuracy - a.accuracy || b.points - a.points);
    else if (mode === "serie")
      copy.sort((a, b) => b.streak - a.streak || b.bestStreak - a.bestStreak || b.points - a.points);
    // "puncte" keeps the incoming (official) order
    return copy;
  }, [rows, projected, mode]);

  const maxPoints = Math.max(1, ...sorted.map((r) => r.points));

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {SORTS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setMode(opt.key)}
            className={cn(
              "border px-3.5 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors clip-chip",
              mode === opt.key
                ? "border-lime bg-lime text-on-lime"
                : "border-line-strong bg-surface text-ink-dim hover:border-lime hover:text-ink"
            )}
          >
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

      {live && (
        <p className="mb-3 font-mono text-[11px] uppercase tracking-wider text-red">
          Clasament proiectat cu scorul de pe teren chiar acum
        </p>
      )}

      <div className="divide-y divide-line border border-line-strong bg-surface clip-notch">
        {sorted.map((row) => (
          <StandingRowItem
            key={row.player.slug}
            row={row}
            maxPoints={maxPoints}
            spark={row.spark}
            showMovement={mode === "puncte" || mode === "live"}
            movementTone={mode === "live" ? "live" : "default"}
          />
        ))}
      </div>
    </div>
  );
}
