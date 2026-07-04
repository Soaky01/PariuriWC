import type { Pick } from "@/lib/types";

/**
 * Superbet "Rezultat final" (1/X/2 la 90 min) cote for the knockout ties,
 * hand-entered from the Superbet listing. Keyed by the two teams' slugs as
 * `home|away` (1 = home win, 2 = away win). These override the live market odds
 * on the pick board; any tie not listed here falls back to the market odds
 * (DraftKings via ESPN). Update each round from a fresh Superbet screenshot.
 */
export const SUPERBET_ODDS: Record<string, Record<Pick, number>> = {
  // Optimi (round of 16)
  "canada|maroc": { "1": 5.0, X: 3.5, "2": 1.8 },
  "paraguay|franta": { "1": 15.0, X: 6.9, "2": 1.2 },
  "brazilia|norvegia": { "1": 1.85, X: 3.75, "2": 4.25 },
  "mexic|anglia": { "1": 3.2, X: 3.15, "2": 2.42 },
  "portugalia|spania": { "1": 4.1, X: 3.6, "2": 1.92 },
  "sua|belgia": { "1": 2.75, X: 3.4, "2": 2.62 },
  "argentina|egipt": { "1": 1.36, X: 4.9, "2": 9.4 },
  "elvetia|columbia": { "1": 3.45, X: 3.25, "2": 2.27 },
};

/**
 * Superbet cote for a tie, trying both orderings. When only the reverse
 * (away|home) is listed, the 1 and 2 are swapped so they still line up with the
 * fixture's actual home/away.
 */
export function superbetOdds(
  homeSlug: string,
  awaySlug: string
): Record<Pick, number> | null {
  const direct = SUPERBET_ODDS[`${homeSlug}|${awaySlug}`];
  if (direct) return direct;
  const rev = SUPERBET_ODDS[`${awaySlug}|${homeSlug}`];
  if (rev) return { "1": rev["2"], X: rev.X, "2": rev["1"] };
  return null;
}
