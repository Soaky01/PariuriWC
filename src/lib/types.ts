export type Pick = "1" | "X" | "2";
export type MatchStatus = "scheduled" | "live" | "finished";
export type ResultSource = "api" | "manual";
export type Stage = "group" | "r32" | "r16" | "qf" | "sf" | "final" | "third";
export type Tier = "lion" | "chicken" | "penguin";

export interface Player {
  id: number;
  name: string;
  slug: string;
  is_ai: boolean;
  sort_order: number;
}

export interface Match {
  id: number;
  kickoff_at: string | null;
  home: string;
  away: string;
  group_label: string | null;
  stage: Stage;
  home_goals: number | null;
  away_goals: number | null;
  status: MatchStatus;
  outcome: Pick | null;
  result_source: ResultSource | null;
  provider_fixture_id: number | null;
  /** Live clock label (e.g. "45'", "Pauză"), set at read time for live matches. */
  minute?: string | null;
  /** Short trivia about the fixture, overlaid at read time from data/fun-facts. */
  fun_fact?: string | null;
}

export interface PickRow {
  match_id: number;
  player_slug: string;
  pick: Pick | null;
}

/** A player's self-entered knockout 1X2 prediction (match_id = ESPN event id). */
export interface KoPickRow {
  match_id: number;
  player_slug: string;
  pick: Pick;
}

export interface ChampionPick {
  player_slug: string;
  team: string;
}

export interface SeedData {
  players: Player[];
  matches: Match[];
  picks: PickRow[];
  champions: ChampionPick[];
}

/** Per-player computed standing row. */
export interface StandingRow {
  player: Player;
  points: number;
  played: number;       // finished matches the player had a pick on
  totalPicks: number;   // finished matches overall
  accuracy: number;     // points / played (0..1)
  tier: Tier;
  rank: number;         // 1-based, ties share a rank
  streak: number;       // current correct streak (chronological)
  bestStreak: number;
  delta?: number;       // rank change vs before the last finished match (+ = up)
  liveBonus?: number;   // provisional points from live matches (already in `points`)
}
