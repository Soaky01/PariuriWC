"use client";

import { useEffect, useMemo, useState } from "react";
import type { KoPickRow, Player } from "@/lib/types";
import type { KnockoutFixture } from "@/lib/providers/espn-knockout";
import {
  computeKnockoutStandings,
  finishedKoFixtures,
  projectedKnockoutStandings,
} from "@/lib/dal/standings";
import { listKoPicks } from "@/lib/ko-picks";
import { StandingsTable } from "@/components/standings/standings-table";
import { Skeleton } from "@/components/ui/skeleton";

export function KnockoutStandings({
  players,
  fixtures,
  compact = false,
}: {
  players: Player[];
  fixtures: KnockoutFixture[];
  compact?: boolean;
}) {
  const [humanPicks, setHumanPicks] = useState<KoPickRow[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const data = await listKoPicks();
      if (alive) {
        setHumanPicks(data);
        setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  // The AI plays every real fixture: the bookmaker favorite (home fallback).
  const aiPicks = useMemo<KoPickRow[]>(
    () =>
      fixtures
        .filter((f) => f.bothReal)
        .map((f) => ({
          match_id: f.id,
          player_slug: "ai",
          pick: f.favorite ?? "1",
        })),
    [fixtures]
  );

  const hasLive = useMemo(() => fixtures.some((f) => f.status === "live"), [fixtures]);

  const rows = useMemo(() => {
    const allPicks = [...humanPicks, ...aiPicks];
    return hasLive
      ? projectedKnockoutStandings(players, fixtures, allPicks)
      : computeKnockoutStandings(players, fixtures, allPicks);
  }, [players, fixtures, humanPicks, aiPicks, hasLive]);

  const playedCount = finishedKoFixtures(fixtures).length;

  if (!loaded) {
    return <Skeleton className="h-64 w-full" />;
  }

  return (
    <div className="space-y-3">
      <StandingsTable
        rows={rows}
        compact={compact}
        showMovement={hasLive}
        movementTone="live"
      />
      {hasLive ? (
        <p className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-red">
          <span className="h-1.5 w-1.5 animate-live bg-red" aria-hidden />
          Punctaj live · include meciurile în desfășurare cu scorul de acum
        </p>
      ) : (
        playedCount === 0 && (
          <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
            Punctele încep când se joacă primul meci din faza eliminatorie.
          </p>
        )
      )}
    </div>
  );
}
