import type { Match } from "@/lib/types";
import { SUPABASE_URL, SUPABASE_ANON } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

export interface ScoreBet {
  id: string;
  match_id: number;
  bettor_slug: string;
  stake: number;
  pred_home: number;
  pred_away: number;
  created_at: string;
}

export type NewBet = Omit<ScoreBet, "id" | "created_at">;

/** When Supabase is configured the bets are shared; otherwise they live in
 *  this browser's localStorage (per-device only). */
export const betsShared = Boolean(SUPABASE_URL && SUPABASE_ANON);

/** A game is closed for correct-score bets the instant it kicks off — the
 *  provider already moved it off "scheduled", or its kickoff time has passed
 *  (firm even if the status lags). Only future (not-yet-started) games are
 *  bettable. */
export function hasKickedOff(match: Match): boolean {
  if (match.status !== "scheduled") return true;
  if (!match.kickoff_at) return false;
  const t = Date.parse(match.kickoff_at);
  return Number.isFinite(t) && Date.now() >= t;
}

const LS_KEY = "score_bets_v1";

type Client = ReturnType<typeof createClient>;
let _sb: Client | null = null;
function sb(): Client {
  if (!_sb) _sb = createClient();
  return _sb;
}

function readLocal(): ScoreBet[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || "[]") as ScoreBet[];
  } catch {
    return [];
  }
}
function writeLocal(bets: ScoreBet[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(bets));
}

export async function listBets(): Promise<ScoreBet[]> {
  if (betsShared) {
    const { data } = await sb()
      .from("score_bets")
      .select("*")
      .order("created_at", { ascending: true });
    return (data as ScoreBet[] | null) ?? [];
  }
  return readLocal();
}

export async function addBet(input: NewBet): Promise<{ ok: boolean; error?: string }> {
  if (betsShared) {
    const { error } = await sb().from("score_bets").insert(input);
    if (error) {
      const dup = error.code === "23505";
      return { ok: false, error: dup ? "Ai pariat deja la acest meci." : error.message };
    }
    return { ok: true };
  }
  const all = readLocal();
  if (all.some((b) => b.match_id === input.match_id && b.bettor_slug === input.bettor_slug)) {
    return { ok: false, error: "Ai pariat deja la acest meci." };
  }
  all.push({ ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() });
  writeLocal(all);
  return { ok: true };
}

export async function removeBet(id: string): Promise<void> {
  if (betsShared) {
    await sb().from("score_bets").delete().eq("id", id);
    return;
  }
  writeLocal(readLocal().filter((b) => b.id !== id));
}

// ---- settlement ----------------------------------------------------

export interface Settlement {
  pot: number;
  final: { home: number; away: number } | null;
  winners: ScoreBet[];
  perWinner: number;
  status: "pending" | "won" | "void"; // void = finished but nobody nailed it
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Pot, winner-takes-all: exact-score winners split the pot equally; if nobody
 *  is right the pot is returned (void). */
export function settle(bets: ScoreBet[], match: Match): Settlement {
  const pot = round2(bets.reduce((s, b) => s + b.stake, 0));
  const finished =
    match.status === "finished" && match.home_goals != null && match.away_goals != null;
  if (!finished) return { pot, final: null, winners: [], perWinner: 0, status: "pending" };

  const fh = match.home_goals as number;
  const fa = match.away_goals as number;
  const winners = bets.filter((b) => b.pred_home === fh && b.pred_away === fa);
  if (winners.length === 0)
    return { pot, final: { home: fh, away: fa }, winners: [], perWinner: 0, status: "void" };

  return {
    pot,
    final: { home: fh, away: fa },
    winners,
    perWinner: round2(pot / winners.length),
    status: "won",
  };
}
