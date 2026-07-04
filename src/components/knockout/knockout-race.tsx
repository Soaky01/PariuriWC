"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils/cn";
import type { Player } from "@/lib/types";
import type {
  KnockoutFixture,
  KnockoutRoundKey,
} from "@/lib/providers/espn-knockout";
import { useStoredValue } from "@/lib/utils/use-stored-value";
import { KnockoutStandings } from "@/components/knockout/knockout-standings";

/**
 * The knockout leaderboard as a per-round race: each round is scored on its own
 * (a fresh start), with a segmented switcher to look back at earlier rounds.
 * Defaults to the active round; remembers the last-viewed round across pages.
 */
export function KnockoutRace({
  players,
  fixtures,
  rounds,
  activeKey,
  compact = false,
}: {
  players: Player[];
  fixtures: KnockoutFixture[];
  rounds: { key: KnockoutRoundKey; title: string }[];
  activeKey: KnockoutRoundKey;
  compact?: boolean;
}) {
  const [saved, setSaved] = useStoredValue("ko_race_round", "");
  const selected = useMemo<KnockoutRoundKey>(() => {
    const valid = rounds.some((r) => r.key === saved);
    return valid ? (saved as KnockoutRoundKey) : activeKey;
  }, [saved, rounds, activeKey]);

  const current = rounds.find((r) => r.key === selected) ?? rounds[0];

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
      <KnockoutStandings
        players={players}
        fixtures={fixtures}
        roundKey={selected}
        roundLabel={current?.title.toLowerCase()}
        compact={compact}
      />
    </div>
  );
}
