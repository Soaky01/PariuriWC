"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useStoredValue } from "@/lib/utils/use-stored-value";

/**
 * Segmented switcher over knockout rounds that shows the selected round's
 * pre-rendered panel. Defaults to the active round; remembers the choice.
 * Panels are keyed by round key (e.g. "round-of-16").
 */
export function RoundTabs({
  rounds,
  activeKey,
  panels,
  storageKey = "ko_history_round",
}: {
  rounds: { key: string; title: string }[];
  activeKey: string;
  panels: Record<string, ReactNode>;
  storageKey?: string;
}) {
  const [saved, setSaved] = useStoredValue(storageKey, "");
  const selected = rounds.some((r) => r.key === saved) ? saved : activeKey;

  return (
    <div className="space-y-4">
      {rounds.length > 1 && (
        <div className="inline-flex flex-wrap border border-line-strong bg-bg-2 p-0.5 clip-chip">
          {rounds.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setSaved(r.key)}
              aria-pressed={selected === r.key}
              className={cn(
                "px-3.5 py-1.5 font-display text-sm font-bold uppercase tracking-wide transition-colors clip-chip",
                selected === r.key
                  ? "bg-lime text-on-lime"
                  : "text-ink-dim hover:text-ink"
              )}
            >
              {r.title}
            </button>
          ))}
        </div>
      )}
      <div>{panels[selected]}</div>
    </div>
  );
}
