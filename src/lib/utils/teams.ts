/**
 * Romanian team name -> ISO country code, for flag emoji + short codes.
 * Covers every team present in the family's sheet.
 */
const TEAM_CODES: Record<string, string> = {
  Mexic: "MX",
  "Africa de Sud": "ZA",
  "Coreea de Sud": "KR",
  Cehia: "CZ",
  Canada: "CA",
  "Bosnia si Hertegovina": "BA",
  SUA: "US",
  Paraguay: "PY",
  Qatar: "QA",
  Elvetia: "CH",
  Brazilia: "BR",
  Maroc: "MA",
  Haiti: "HT",
  Scotia: "GB-SCT",
  Australia: "AU",
  Turcia: "TR",
  Germania: "DE",
  Curacao: "CW",
  Olanda: "NL",
  Japonia: "JP",
  "Coasta de Fildes": "CI",
  Ecuador: "EC",
  Suedia: "SE",
  Tunisia: "TN",
  Spania: "ES",
  "Capul Verde": "CV",
  Belgia: "BE",
  Egipt: "EG",
  "Arabia Saudita": "SA",
  Uruguay: "UY",
  Iran: "IR",
  "Noua Zeelanda": "NZ",
  Franta: "FR",
  Senegal: "SN",
  Irak: "IQ",
  Norvegia: "NO",
  Argentina: "AR",
  Algeria: "DZ",
  Austria: "AT",
  Iordania: "JO",
  Portugalia: "PT",
  "RD Congo": "CD",
  Anglia: "GB-ENG",
  Croatia: "HR",
  Ghana: "GH",
  Panama: "PA",
  Uzbekistan: "UZ",
  Columbia: "CO",
};

const SPECIAL_FLAGS: Record<string, string> = {
  "GB-SCT": "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
  "GB-ENG": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
};

export function teamCode(name: string): string {
  return TEAM_CODES[name] ?? name.slice(0, 3).toUpperCase();
}

/** Three-letter scoreboard abbreviation. */
export function teamAbbr(name: string): string {
  const code = TEAM_CODES[name];
  if (code === "GB-SCT") return "SCO";
  if (code === "GB-ENG") return "ENG";
  // Use a readable RO-derived 3-letter tag.
  const cleaned = name.replace(/[^A-Za-zĂÂÎȘȚăâîșț ]/g, "");
  const parts = cleaned.split(" ").filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0] + (parts[1][1] ?? "")).toUpperCase();
  }
  return cleaned.slice(0, 3).toUpperCase();
}

export function flag(name: string): string {
  const code = TEAM_CODES[name];
  if (!code) return "⚽";
  if (SPECIAL_FLAGS[code]) return SPECIAL_FLAGS[code];
  const cc = code.toUpperCase();
  if (cc.length !== 2) return "⚽";
  const A = 0x1f1e6;
  return String.fromCodePoint(
    A + cc.charCodeAt(0) - 65,
    A + cc.charCodeAt(1) - 65
  );
}
