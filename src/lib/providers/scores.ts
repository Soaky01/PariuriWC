import { fetchEspnFixtures } from "./espn";
import type { ProviderFixture } from "./types";

/**
 * Single entry point for live results. Defaults to the free ESPN source, which
 * needs no key — so automatic scores work out of the box. Set
 * DISABLE_AUTO_SCORES=true to turn it off (e.g. to manage scores only by hand).
 */
export function autoScoresEnabled(): boolean {
  return process.env.DISABLE_AUTO_SCORES !== "true";
}

export async function fetchFixtures(opts?: {
  revalidate?: number;
}): Promise<{ fixtures: ProviderFixture[]; error?: string }> {
  if (!autoScoresEnabled()) return { fixtures: [], error: "disabled" };
  return fetchEspnFixtures(opts);
}
