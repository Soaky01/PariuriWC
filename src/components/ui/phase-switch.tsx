"use client";

import { type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { useStoredValue } from "@/lib/utils/use-stored-value";

export type PhaseKey = "ko" | "group";

/**
 * Segmented Eliminatorii ⟷ Grupe switch. Renders the active phase's content and
 * remembers the choice across pages in localStorage. Defaults to the knockout
 * view (the site's current focus); falls back to group when knockout hasn't
 * started yet.
 */
export function PhaseSwitch({
  knockout,
  group,
  defaultPhase = "ko",
  koLabel = "Eliminatorii",
  groupLabel = "Grupe",
  storageKey = "focus_phase",
  className,
}: {
  knockout: ReactNode;
  group: ReactNode;
  defaultPhase?: PhaseKey;
  koLabel?: string;
  groupLabel?: string;
  storageKey?: string;
  className?: string;
}) {
  const [saved, setSaved] = useStoredValue(storageKey, "");
  const phase: PhaseKey = saved === "ko" || saved === "group" ? saved : defaultPhase;

  function choose(next: PhaseKey) {
    setSaved(next);
  }

  const tabs: { key: PhaseKey; label: string }[] = [
    { key: "ko", label: koLabel },
    { key: "group", label: groupLabel },
  ];

  return (
    <div className={className}>
      <div className="inline-flex border border-line-strong bg-bg-2 p-0.5 clip-chip">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => choose(t.key)}
            aria-pressed={phase === t.key}
            className={cn(
              "px-3.5 py-1.5 font-display text-sm font-bold uppercase tracking-wide transition-colors clip-chip",
              phase === t.key
                ? "bg-lime text-on-lime"
                : "text-ink-dim hover:text-ink"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="mt-4">{phase === "ko" ? knockout : group}</div>
    </div>
  );
}
