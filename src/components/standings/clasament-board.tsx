"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/utils/cn";
import type { StandingRow } from "@/lib/types";
import { StandingRowItem } from "./standing-row";

const SORTS = [
  { key: "puncte", label: "Puncte" },
  { key: "acuratete", label: "Acuratețe" },
  { key: "serie", label: "Serie" },
] as const;

type SortKey = (typeof SORTS)[number]["key"];

export function ClasamentBoard({ rows }: { rows: StandingRow[] }) {
  const [sort, setSort] = useState<SortKey>("puncte");
  const maxPoints = Math.max(1, ...rows.map((r) => r.points));

  const sorted = useMemo(() => {
    const copy = [...rows];
    if (sort === "acuratete")
      copy.sort((a, b) => b.accuracy - a.accuracy || b.points - a.points);
    else if (sort === "serie")
      copy.sort((a, b) => b.streak - a.streak || b.bestStreak - a.bestStreak || b.points - a.points);
    // "puncte" keeps the incoming (official) order
    return copy;
  }, [rows, sort]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {SORTS.map((opt) => (
          <button
            key={opt.key}
            type="button"
            onClick={() => setSort(opt.key)}
            className={cn(
              "border px-3.5 py-1.5 font-display text-base font-bold uppercase tracking-wide transition-colors clip-chip",
              sort === opt.key
                ? "border-lime bg-lime text-on-lime"
                : "border-line-strong bg-surface text-ink-dim hover:border-lime hover:text-ink"
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="divide-y divide-line border border-line-strong bg-surface clip-notch">
        {sorted.map((row) => (
          <StandingRowItem
            key={row.player.slug}
            row={row}
            maxPoints={maxPoints}
            showMovement={sort === "puncte"}
          />
        ))}
      </div>
    </div>
  );
}
