/**
 * Betting feature switches. All the betting code stays in place — flip these to
 * reopen a game later without restoring anything.
 */

/** Self-service knockout 1/X/2 picks (the /pronostic board, nav item, home CTA).
 *  Closed once the round kicks off. Set to `true` to reopen. */
export const KO_BETTING_OPEN: boolean = false;

/** Correct-score pot bets (/scor-corect). Stay open, but only for games that
 *  haven't kicked off yet — see the board's "scheduled only" filter. */
export const SCORE_BETTING_OPEN: boolean = true;
