"use client";

import { useEffect, useMemo, useState } from "react";
import type { KoPickRow, Player } from "@/lib/types";
import type {
  KnockoutFixture,
  KnockoutRoundKey,
} from "@/lib/providers/espn-knockout";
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
  roundKey,
  roundLabel,
  compact = false,
}: {
  players: Player[];
  fixtures: KnockoutFixture[];
  /** Scope scoring to a single round (each round is its own fresh race). */
  roundKey?: KnockoutRoundKey;
  /** Round name for the empty-state hint (e.g. "optimi"). */
  roundLabel?: string;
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

  // Real fixtures of the scored round (all real fixtures when unscoped).
  const scoped = useMemo(
    () =>
      fixtures.filter(
        (f) => f.bothReal && (roundKey ? f.roundKey === roundKey : true)
      ),
    [fixtures, roundKey]
  );

  // The AI plays every real fixture: the bookmaker favorite (home fallback).
  const aiPicks = useMemo<KoPickRow[]>(
    () =>
      scoped.map((f) => ({
        match_id: f.id,
        player_slug: "ai",
        pick: f.favorite ?? "1",
      })),
    [scoped]
  );

  const hasLive = useMemo(() => scoped.some((f) => f.status === "live"), [scoped]);

  const rows = useMemo(() => {
    const allPicks = [...humanPicks, ...aiPicks];
    return hasLive
      ? projectedKnockoutStandings(players, scoped, allPicks)
      : computeKnockoutStandings(players, scoped, allPicks);
  }, [players, scoped, humanPicks, aiPicks, hasLive]);

  const playedCount = finishedKoFixtures(scoped).length;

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
            {roundLabel
              ? `Punctele încep când se joacă primul meci din ${roundLabel}.`
              : "Punctele încep când se joacă primul meci din faza eliminatorie."}
          </p>
        )
      )}
    </div>
  );
}
