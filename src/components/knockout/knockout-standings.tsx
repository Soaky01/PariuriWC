"use client";

import { useEffect, useMemo, useState } from "react";
import type { KoPickRow, Player } from "@/lib/types";
import type { KnockoutFixture } from "@/lib/providers/espn-knockout";
import { computeKnockoutStandings, finishedKoFixtures } from "@/lib/dal/standings";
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

  const rows = useMemo(
    () => computeKnockoutStandings(players, fixtures, [...humanPicks, ...aiPicks]),
    [players, fixtures, humanPicks, aiPicks]
  );

  const playedCount = finishedKoFixtures(fixtures).length;

  if (!loaded) {
    return <Skeleton className="h-64 w-full" />;
  }

  return (
    <div className="space-y-3">
      <StandingsTable rows={rows} compact={compact} />
      {playedCount === 0 && (
        <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">
          Punctele încep când se joacă primul meci din faza eliminatorie.
        </p>
      )}
    </div>
  );
}
