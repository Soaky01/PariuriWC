import type { MatchStatus } from "@/lib/types";

export interface ProviderFixture {
  fixtureId: number;
  homeName: string;
  awayName: string;
  homeGoals: number | null;
  awayGoals: number | null;
  status: MatchStatus;
  kickoff: string | null;
  /** Live clock label, e.g. "45'", "HT" — only for in-progress matches. */
  clock: string | null;
}

export interface ScoreProvider {
  name: string;
  /** Fetch all World Cup 2026 fixtures the provider knows about. */
  fetchFixtures(): Promise<ProviderFixture[]>;
}
