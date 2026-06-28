"use client";

import { useEffect, useMemo, useState } from "react";
import type { KoPickRow, Pick } from "@/lib/types";
import { listKoPicks, removeKoPick, upsertKoPick } from "@/lib/ko-picks";
import { useStoredValue } from "@/lib/utils/use-stored-value";

const ME_KEY = "me_slug";

/**
 * Betting closes the instant a game starts. Locked when ESPN already moved the
 * match off "scheduled" (live/finished) OR the kickoff time has passed — so the
 * lock is firm at kickoff even if the provider status lags. Re-evaluated at
 * click time, so a game that starts mid-session still can't be bet on.
 */
export function isKoLocked(f: { status: string; kickoff: string | null }): boolean {
  if (f.status !== "scheduled") return true;
  if (!f.kickoff) return false;
  const t = Date.parse(f.kickoff);
  return Number.isFinite(t) && Date.now() >= t;
}

/**
 * Shared knockout-pick state: who you are (persisted), everyone's picks, and a
 * `cast` action with optimistic update. Used by both the full board and the
 * home featured block so the casting behaviour stays identical.
 */
export function useKoPicks() {
  const [me, setMe] = useStoredValue(ME_KEY, "");
  const [picks, setPicks] = useState<KoPickRow[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const data = await listKoPicks();
      if (alive) {
        setPicks(data);
        setLoaded(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const myPicks = useMemo(() => {
    const m = new Map<number, Pick>();
    for (const p of picks) if (p.player_slug === me) m.set(p.match_id, p.pick);
    return m;
  }, [picks, me]);

  /** Cast (or toggle off) the current player's pick for a match. */
  async function cast(matchId: number, canPick: boolean, pick: Pick) {
    if (!me || !canPick || busyId !== null) return;
    const already = myPicks.get(matchId);
    setBusyId(matchId);
    setPicks((prev) => {
      const rest = prev.filter(
        (p) => !(p.match_id === matchId && p.player_slug === me)
      );
      return already === pick
        ? rest
        : [...rest, { match_id: matchId, player_slug: me, pick }];
    });
    if (already === pick) {
      await removeKoPick(matchId, me);
      setError(null);
    } else {
      const res = await upsertKoPick({ match_id: matchId, player_slug: me, pick });
      setError(res.ok ? null : res.error ?? "Nu s-a putut salva pronosticul.");
    }
    setPicks(await listKoPicks());
    setBusyId(null);
  }

  return { me, setMe, picks, myPicks, loaded, busyId, error, cast };
}
