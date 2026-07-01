import {
  type KnockoutMatch,
  type KnockoutRound,
  type KnockoutRoundKey,
  type KnockoutTeam,
} from "@/lib/providers/espn-knockout";

/**
 * Official FIFA 2026 knockout bracket — fixed topology.
 *
 * ESPN's scoreboard feed gives us the Round-of-32 matchups and results, but its
 * own Round-of-16+ events pair the advancing teams differently from the actual
 * FIFA bracket (it has its own internal slot numbering). So instead of trusting
 * ESPN's later-round events, we rebuild the bracket from the official, fixed
 * topology, deriving each round's teams from the previous round's winners.
 *
 * Topology is expressed in terms of the Round-of-32 *match index* (1–16), where
 * the index is ESPN's events sorted by id. Verified against Wikipedia's official
 * match grid (FIFA matches 73–102):
 *
 *   R16 (matches 89–96), each = the two R32 indices whose winners meet:
 *     M89 {4,7}  M90 {1,3}  M91 {11,12} M92 {9,8}
 *     M93 {2,5}  M94 {6,10} M95 {15,14} M96 {13,16}
 *   QF  (97–100) = R16 numbers {89,90} {93,94} {91,92} {95,96}
 *   SF  (101,102) = QF {97,98} {99,100}
 *   Final = SF {101,102};  3rd place = the two SF losers.
 *
 * The bracket is split into two halves that only meet in the final:
 *   left  half (semifinal 101): R32 indices 4,7,1,3,2,5,6,10
 *   right half (semifinal 102): R32 indices 11,12,9,8,15,14,13,16
 *
 * France (R32 index 7) therefore sits on the left and meets the winner of the
 * Germany/Paraguay tie (index 4) in the Round of 16 — matching the official draw.
 */

// Feeder pairs, 1-based, into the previous round's array (in official order).
const R16_FEEDERS: [number, number][] = [
  [4, 7], // M89
  [1, 3], // M90
  [11, 12], // M91
  [9, 8], // M92
  [2, 5], // M93
  [6, 10], // M94
  [15, 14], // M95
  [13, 16], // M96
];
const QF_FEEDERS: [number, number][] = [
  [1, 2], // M97  ← M89, M90
  [5, 6], // M98  ← M93, M94
  [3, 4], // M99  ← M91, M92
  [7, 8], // M100 ← M95, M96
];
const SF_FEEDERS: [number, number][] = [
  [1, 2], // M101 ← M97, M98
  [3, 4], // M102 ← M99, M100
];

// Official dates (FIFA match schedule) used for the card header before the teams
// are known and we can match the live event. Date-only — kickoff times come from
// the live event once both teams are decided.
const R16_DATES = [
  "2026-07-04", // M89
  "2026-07-04", // M90
  "2026-07-06", // M91
  "2026-07-06", // M92
  "2026-07-05", // M93
  "2026-07-05", // M94
  "2026-07-07", // M95
  "2026-07-07", // M96
];
const QF_DATES = ["2026-07-09", "2026-07-10", "2026-07-11", "2026-07-11"];
const SF_DATES = ["2026-07-14", "2026-07-15"];
const FINAL_DATE = "2026-07-19";
const THIRD_DATE = "2026-07-18";

export interface Bracket2026 {
  /** Round of 32, ESPN order (index 0..15). */
  r32: (KnockoutMatch | null)[];
  /** Round of 16, official order M89..M96 (index 0..7). */
  r16: (KnockoutMatch | null)[];
  /** Quarterfinals, official order M97..M100. */
  qf: (KnockoutMatch | null)[];
  /** Semifinals, official order M101, M102. */
  sf: (KnockoutMatch | null)[];
  final: KnockoutMatch | null;
  third: KnockoutMatch | null;
  /** True once all 16 Round-of-32 matchups are known (bracket is drawable). */
  ready: boolean;
}

function winnerTeam(m: KnockoutMatch): KnockoutTeam | null {
  if (m.home.winner) return m.home;
  if (m.away.winner) return m.away;
  return null;
}
function loserTeam(m: KnockoutMatch): KnockoutTeam | null {
  if (m.home.winner) return m.away;
  if (m.away.winner) return m.home;
  return null;
}

/** A resolved bracket node: the match to render plus the teams that advance. */
interface Node {
  match: KnockoutMatch;
  /** Winner of this match, once decided (feeds the next round). */
  adv: KnockoutTeam | null;
  /** Loser of this match, once decided (feeds the 3rd-place match). */
  los: KnockoutTeam | null;
}

const ROUND_WORD: Record<KnockoutRoundKey, string> = {
  "round-of-32": "șaisprezecime",
  "round-of-16": "optime",
  quarterfinals: "sfert",
  semifinals: "semifinală",
  "3rd-place-match": "finala mică",
  final: "finală",
};

interface Slot {
  label: string;
  isReal: boolean;
}

/** What to show in a downstream slot fed by `node` (the source match). */
function slotFor(node: Node, sourceRound: KnockoutRoundKey, loser = false): Slot {
  const team = loser ? node.los : node.adv;
  if (team) return { label: team.label, isReal: true };
  // Undecided: name the source. For R32, both teams are usually known, so show
  // the matchup ("Franța/Suedia"); deeper rounds fall back to a round label.
  if (node.match.home.isReal && node.match.away.isReal) {
    const verb = loser ? "Pierz." : "Înv.";
    return {
      label: `${verb} ${node.match.home.label}/${node.match.away.label}`,
      isReal: false,
    };
  }
  const verb = loser ? "Pierz." : "Înv.";
  return { label: `${verb} ${ROUND_WORD[sourceRound]}`, isReal: false };
}

/** Find a live event (in `pool`) whose two real teams match the given labels. */
function findByTeams(
  pool: KnockoutMatch[],
  a: string,
  b: string
): KnockoutMatch | null {
  return (
    pool.find((m) => {
      if (!m.home.isReal || !m.away.isReal) return false;
      const labels = [m.home.label, m.away.label];
      return labels.includes(a) && labels.includes(b);
    }) ?? null
  );
}

/** The side of `espn` matching `label`, preserving its winner flag and score. */
function sideOf(espn: KnockoutMatch, label: string): KnockoutTeam {
  return espn.home.label === label ? espn.home : espn.away;
}

/**
 * Build one synthesized downstream match from two source nodes. Enriches with
 * the real live event (kickoff/venue/score/winner/link) once both teams are
 * known; otherwise renders a placeholder card with the official date.
 */
function buildNode(
  homeSrc: Node,
  awaySrc: Node,
  sourceRound: KnockoutRoundKey,
  targetRound: KnockoutRoundKey,
  pool: KnockoutMatch[],
  fallbackDate: string,
  sentinelId: number,
  loser = false
): Node {
  const hs = slotFor(homeSrc, sourceRound, loser);
  const as = slotFor(awaySrc, sourceRound, loser);

  const espn =
    hs.isReal && as.isReal ? findByTeams(pool, hs.label, as.label) : null;

  const home: KnockoutTeam = espn
    ? sideOf(espn, hs.label)
    : { label: hs.label, isReal: hs.isReal, winner: false, score: null };
  const away: KnockoutTeam = espn
    ? sideOf(espn, as.label)
    : { label: as.label, isReal: as.isReal, winner: false, score: null };

  const match: KnockoutMatch = {
    // Real ESPN id when matched (enables the detail link); negative sentinel
    // otherwise so the card never links to a non-existent event.
    id: espn?.id ?? -sentinelId,
    kickoff: espn?.kickoff ?? fallbackDate,
    venue: espn?.venue ?? null,
    status: espn?.status ?? "scheduled",
    minute: espn?.minute ?? null,
    home,
    away,
  };

  return {
    match,
    adv: espn ? winnerTeam(espn) : null,
    los: espn ? loserTeam(espn) : null,
  };
}

/**
 * Assemble the full official bracket from ESPN's fetched rounds. R32 matches and
 * results come straight from ESPN; everything downstream is derived.
 */
export function buildBracket2026(rounds: KnockoutRound[]): Bracket2026 {
  const byKey = new Map<KnockoutRoundKey, KnockoutMatch[]>();
  for (const r of rounds) {
    byKey.set(r.key, [...r.matches].sort((a, b) => a.id - b.id));
  }

  const r32 = byKey.get("round-of-32") ?? [];
  const r16Pool = byKey.get("round-of-16") ?? [];
  const qfPool = byKey.get("quarterfinals") ?? [];
  const sfPool = byKey.get("semifinals") ?? [];
  const finalPool = byKey.get("final") ?? [];
  const thirdPool = byKey.get("3rd-place-match") ?? [];

  const ready = r32.length >= 16;

  const r32Nodes: Node[] = r32.map((m) => ({
    match: m,
    adv: winnerTeam(m),
    los: loserTeam(m),
  }));

  const r16Nodes = R16_FEEDERS.map(([h, a], i) =>
    buildNode(
      r32Nodes[h - 1],
      r32Nodes[a - 1],
      "round-of-32",
      "round-of-16",
      r16Pool,
      R16_DATES[i],
      89 + i
    )
  );

  const qfNodes = QF_FEEDERS.map(([h, a], i) =>
    buildNode(
      r16Nodes[h - 1],
      r16Nodes[a - 1],
      "round-of-16",
      "quarterfinals",
      qfPool,
      QF_DATES[i],
      97 + i
    )
  );

  const sfNodes = SF_FEEDERS.map(([h, a], i) =>
    buildNode(
      qfNodes[h - 1],
      qfNodes[a - 1],
      "quarterfinals",
      "semifinals",
      sfPool,
      SF_DATES[i],
      101 + i
    )
  );

  const finalNode = buildNode(
    sfNodes[0],
    sfNodes[1],
    "semifinals",
    "final",
    finalPool,
    FINAL_DATE,
    103
  );

  const thirdNode = buildNode(
    sfNodes[0],
    sfNodes[1],
    "semifinals",
    "3rd-place-match",
    thirdPool,
    THIRD_DATE,
    104,
    true // losers
  );

  return {
    r32: r32Nodes.map((n) => n.match),
    r16: r16Nodes.map((n) => n.match),
    qf: qfNodes.map((n) => n.match),
    sf: sfNodes.map((n) => n.match),
    final: finalNode.match,
    third: thirdNode.match,
    ready,
  };
}
