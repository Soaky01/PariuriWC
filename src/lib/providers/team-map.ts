/**
 * Romanian team label (as used in our data) -> English name as it appears in
 * API-Football. Used to match incoming fixtures to our matches by team pair.
 */
export const RO_TO_EN: Record<string, string> = {
  Mexic: "Mexico",
  "Africa de Sud": "South Africa",
  "Coreea de Sud": "South Korea",
  Cehia: "Czech Republic",
  Canada: "Canada",
  "Bosnia si Hertegovina": "Bosnia and Herzegovina",
  SUA: "USA",
  Paraguay: "Paraguay",
  Qatar: "Qatar",
  Elvetia: "Switzerland",
  Brazilia: "Brazil",
  Maroc: "Morocco",
  Haiti: "Haiti",
  Scotia: "Scotland",
  Australia: "Australia",
  Turcia: "Turkey",
  Germania: "Germany",
  Curacao: "Curacao",
  Olanda: "Netherlands",
  Japonia: "Japan",
  "Coasta de Fildes": "Ivory Coast",
  Ecuador: "Ecuador",
  Suedia: "Sweden",
  Tunisia: "Tunisia",
  Spania: "Spain",
  "Capul Verde": "Cape Verde Islands",
  Belgia: "Belgium",
  Egipt: "Egypt",
  "Arabia Saudita": "Saudi Arabia",
  Uruguay: "Uruguay",
  Iran: "Iran",
  "Noua Zeelanda": "New Zealand",
  Franta: "France",
  Senegal: "Senegal",
  Irak: "Iraq",
  Norvegia: "Norway",
  Argentina: "Argentina",
  Algeria: "Algeria",
  Austria: "Austria",
  Iordania: "Jordan",
  Portugalia: "Portugal",
  "RD Congo": "DR Congo",
  Anglia: "England",
  Croatia: "Croatia",
  Ghana: "Ghana",
  Panama: "Panama",
  Uzbekistan: "Uzbekistan",
  Columbia: "Colombia",
};

/** Aliases for the few names that vary between API providers. */
const ALIASES: Record<string, string[]> = {
  "South Korea": ["korea republic", "korea south"],
  USA: ["united states", "united states of america"],
  Turkey: ["turkiye", "türkiye"],
  "Czech Republic": ["czechia"],
  "Ivory Coast": ["cote d ivoire", "cote divoire", "cote d'ivoire"],
  "Cape Verde Islands": ["cape verde"],
  "DR Congo": ["congo dr", "democratic republic of congo", "congo democratic republic"],
  "Bosnia and Herzegovina": ["bosnia herzegovina", "bosnia"],
};

export function normalizeTeam(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]/g, "")
    .trim();
}

/** Set of normalized tokens that should match a given English name. */
export function matchKeys(enName: string): string[] {
  const keys = [normalizeTeam(enName)];
  for (const alias of ALIASES[enName] ?? []) keys.push(normalizeTeam(alias));
  return keys;
}

/** Resolve an API (English) team name back to our Romanian label. */
export function resolveRoTeam(apiName: string): string {
  const key = normalizeTeam(apiName);
  for (const [ro, en] of Object.entries(RO_TO_EN)) {
    if (matchKeys(en).includes(key)) return ro;
  }
  return apiName;
}

/** Unordered, normalized key for a match's team pair. */
export function pairKey(homeRo: string, awayRo: string): string {
  const h = RO_TO_EN[homeRo] ?? homeRo;
  const a = RO_TO_EN[awayRo] ?? awayRo;
  return [normalizeTeam(h), normalizeTeam(a)].sort().join("__");
}
