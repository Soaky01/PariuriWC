"use client";

import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils/cn";
import type { Player } from "@/lib/types";

const SELECT =
  "w-full appearance-none border border-line-strong bg-bg-2 px-3 py-2.5 font-display text-lg font-bold uppercase tracking-tight text-ink transition-colors clip-chip hover:border-lime focus:border-lime";

export function H2HSelectors({
  players,
  a,
  b,
}: {
  players: Player[];
  a: string;
  b: string;
}) {
  const router = useRouter();
  const go = (na: string, nb: string) => {
    if (na === nb) return;
    router.push(`/cap-la-cap?a=${na}&b=${nb}`);
  };

  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <select
        aria-label="Primul jucător"
        value={a}
        onChange={(e) => go(e.target.value, b)}
        className={cn(SELECT, "text-lime")}
      >
        {players.map((p) => (
          <option key={p.slug} value={p.slug} disabled={p.slug === b}>
            {p.name}
          </option>
        ))}
      </select>

      <button
        type="button"
        onClick={() => go(b, a)}
        aria-label="Inversează"
        className="grid h-10 w-10 shrink-0 place-items-center border border-line-strong bg-surface font-mono text-ink-dim transition-colors clip-chip hover:border-lime hover:text-lime"
      >
        ⇄
      </button>

      <select
        aria-label="Al doilea jucător"
        value={b}
        onChange={(e) => go(a, e.target.value)}
        className={cn(SELECT, "text-amber")}
      >
        {players.map((p) => (
          <option key={p.slug} value={p.slug} disabled={p.slug === a}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}
