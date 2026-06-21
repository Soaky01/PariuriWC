/**
 * Per-country World Cup background, keyed by the Romanian team name used in the
 * seed (must match the keys in `lib/utils/teams.ts`). Surfaced on the country
 * page (`/echipa/[slug]`). Facts are widely-known WC history; `appearances`
 * counts include the 2026 edition.
 */
export interface CountryInfo {
  /** World Cup titles won. */
  titles: number;
  /** Finals reached (incl. the wins). */
  finals: number;
  /** Best-ever finish, short Romanian label. */
  bestFinish: string;
  /** World Cup appearances, including 2026. */
  appearances: number;
  /** Confederation, Romanian-friendly label. */
  confederation: string;
  /** Nickname / porecla. */
  nickname: string;
  /** One-line Romanian blurb with the headline fact. */
  blurb: string;
}

const UEFA = "UEFA (Europa)";
const CONMEBOL = "CONMEBOL (America de Sud)";
const CONCACAF = "CONCACAF (America de Nord)";
const CAF = "CAF (Africa)";
const AFC = "AFC (Asia)";
const OFC = "OFC (Oceania)";

export const COUNTRY_INFO: Record<string, CountryInfo> = {
  Brazilia: {
    titles: 5,
    finals: 7,
    bestFinish: "Campioană (×5)",
    appearances: 23,
    confederation: CONMEBOL,
    nickname: "Seleção",
    blurb:
      "Singura națiune prezentă la toate edițiile Campionatului Mondial și recordmenă cu 5 trofee (1958, 1962, 1970, 1994, 2002).",
  },
  Germania: {
    titles: 4,
    finals: 8,
    bestFinish: "Campioană (×4)",
    appearances: 21,
    confederation: UEFA,
    nickname: "Die Mannschaft",
    blurb:
      "Patru titluri mondiale (1954, 1974, 1990, 2014) și un record de 8 finale jucate.",
  },
  Argentina: {
    titles: 3,
    finals: 6,
    bestFinish: "Campioană (×3)",
    appearances: 19,
    confederation: CONMEBOL,
    nickname: "La Albiceleste",
    blurb:
      "Campioană mondială în 1978, 1986 și 2022, ultima oară cu Lionel Messi căpitan.",
  },
  Franta: {
    titles: 2,
    finals: 4,
    bestFinish: "Campioană (×2)",
    appearances: 17,
    confederation: UEFA,
    nickname: "Les Bleus",
    blurb:
      "Campioană acasă în 1998 și din nou în 2018; finalistă în 2006 și 2022.",
  },
  Uruguay: {
    titles: 2,
    finals: 2,
    bestFinish: "Campioană (×2)",
    appearances: 15,
    confederation: CONMEBOL,
    nickname: "La Celeste",
    blurb:
      "A câștigat chiar prima ediție a Mondialului, în 1930, acasă, plus titlul din 1950.",
  },
  Spania: {
    titles: 1,
    finals: 1,
    bestFinish: "Campioană (2010)",
    appearances: 17,
    confederation: UEFA,
    nickname: "La Roja",
    blurb:
      "Campioană mondială în 2010, în Africa de Sud, cu un gol al lui Iniesta în finală.",
  },
  Anglia: {
    titles: 1,
    finals: 2,
    bestFinish: "Campioană (1966)",
    appearances: 17,
    confederation: UEFA,
    nickname: "Three Lions",
    blurb:
      "Campioană mondială acasă în 1966; a revenit în finală abia după decenii.",
  },
  Olanda: {
    titles: 0,
    finals: 3,
    bestFinish: "Vicecampioană (×3)",
    appearances: 12,
    confederation: UEFA,
    nickname: "Oranje",
    blurb:
      "A pierdut trei finale (1974, 1978, 2010) fără să cucerească vreodată trofeul.",
  },
  Suedia: {
    titles: 0,
    finals: 1,
    bestFinish: "Vicecampioană (1958)",
    appearances: 13,
    confederation: UEFA,
    nickname: "Blågult",
    blurb:
      "Vicecampioană în 1958, când a găzduit turneul și a pierdut finala cu Brazilia lui Pelé.",
  },
  Croatia: {
    titles: 0,
    finals: 1,
    bestFinish: "Vicecampioană (2018)",
    appearances: 7,
    confederation: UEFA,
    nickname: "Vatreni",
    blurb:
      "Finalistă în 2018 și pe locul 3 în 2022 — performanțe uriașe pentru o țară mică.",
  },
  Belgia: {
    titles: 0,
    finals: 0,
    bestFinish: "Locul 3 (2018)",
    appearances: 15,
    confederation: UEFA,
    nickname: "Diavolii Roșii",
    blurb:
      "Cea mai bună clasare este locul 3 în 2018, cu generația de aur a lui De Bruyne și Hazard.",
  },
  Portugalia: {
    titles: 0,
    finals: 0,
    bestFinish: "Locul 3 (1966)",
    appearances: 9,
    confederation: UEFA,
    nickname: "Seleção das Quinas",
    blurb:
      "Locul 3 în 1966 cu Eusébio și semifinală în 2006; sprijinită apoi de Cristiano Ronaldo.",
  },
  Elvetia: {
    titles: 0,
    finals: 0,
    bestFinish: "Sferturi (×3)",
    appearances: 13,
    confederation: UEFA,
    nickname: "Nati",
    blurb:
      "A ajuns în sferturi în 1934, 1938 și 1954 (turneu găzduit acasă).",
  },
  Austria: {
    titles: 0,
    finals: 0,
    bestFinish: "Locul 3 (1954)",
    appearances: 8,
    confederation: UEFA,
    nickname: "Das Team",
    blurb:
      "Locul 3 în 1954, după celebrul 7-5 cu Elveția, cel mai prolific meci din istoria CM.",
  },
  Cehia: {
    titles: 0,
    finals: 2,
    bestFinish: "Vicecampioană (ca Cehoslovacia)",
    appearances: 10,
    confederation: UEFA,
    nickname: "Národní tým",
    blurb:
      "Ca Cehoslovacia a jucat două finale (1934 și 1962), pierdute ambele la limită.",
  },
  Scotia: {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 9,
    confederation: UEFA,
    nickname: "Tartan Army",
    blurb:
      "A jucat la opt Mondiale dar nu a trecut niciodată de faza grupelor.",
  },
  Norvegia: {
    titles: 0,
    finals: 0,
    bestFinish: "Optimi (1998)",
    appearances: 4,
    confederation: UEFA,
    nickname: "Løvene",
    blurb:
      "Cea mai bună performanță sunt optimile din 1998; revine la Mondial după mult timp.",
  },
  Turcia: {
    titles: 0,
    finals: 0,
    bestFinish: "Locul 3 (2002)",
    appearances: 3,
    confederation: UEFA,
    nickname: "Ay-Yıldızlılar",
    blurb:
      "Surpriza ediției 2002, încheiată pe locul 3 cu golgheterul turneului, Hakan Şükür.",
  },
  Columbia: {
    titles: 0,
    finals: 0,
    bestFinish: "Sferturi (2014)",
    appearances: 7,
    confederation: CONMEBOL,
    nickname: "Los Cafeteros",
    blurb:
      "Sferturi în 2014, cu James Rodríguez golgheter al turneului.",
  },
  Ecuador: {
    titles: 0,
    finals: 0,
    bestFinish: "Optimi (2006)",
    appearances: 5,
    confederation: CONMEBOL,
    nickname: "La Tri",
    blurb:
      "A ajuns în optimi la al doilea său Mondial, în 2006.",
  },
  Paraguay: {
    titles: 0,
    finals: 0,
    bestFinish: "Sferturi (2010)",
    appearances: 9,
    confederation: CONMEBOL,
    nickname: "La Albirroja",
    blurb:
      "Cea mai bună clasare sunt sferturile din 2010, pierdute la limită cu Spania.",
  },
  Mexic: {
    titles: 0,
    finals: 0,
    bestFinish: "Sferturi (1970, 1986)",
    appearances: 18,
    confederation: CONCACAF,
    nickname: "El Tri",
    blurb:
      "Gazdă în 1970 și 1986, când a atins de două ori sferturile; co-gazdă în 2026.",
  },
  SUA: {
    titles: 0,
    finals: 0,
    bestFinish: "Locul 3 (1930)",
    appearances: 12,
    confederation: CONCACAF,
    nickname: "The Stars and Stripes",
    blurb:
      "Semifinalistă la prima ediție, în 1930; co-gazdă a Mondialului din 2026.",
  },
  Canada: {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 3,
    confederation: CONCACAF,
    nickname: "Les Rouges",
    blurb:
      "Co-gazdă în 2026; anterior a jucat la Mondial doar în 1986 și 2022.",
  },
  Panama: {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 2,
    confederation: CONCACAF,
    nickname: "La Marea Roja",
    blurb:
      "A debutat la Mondial în 2018; 2026 este a doua sa prezență.",
  },
  Curacao: {
    titles: 0,
    finals: 0,
    bestFinish: "Debut",
    appearances: 1,
    confederation: CONCACAF,
    nickname: "Tubarões",
    blurb:
      "Una dintre cele mai mici națiuni calificate vreodată — debut absolut la Mondial în 2026.",
  },
  Haiti: {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 2,
    confederation: CONCACAF,
    nickname: "Les Grenadiers",
    blurb:
      "Revine la Mondial după unica prezență de la ediția din 1974.",
  },
  Maroc: {
    titles: 0,
    finals: 0,
    bestFinish: "Locul 4 (2022)",
    appearances: 7,
    confederation: CAF,
    nickname: "Leii din Atlas",
    blurb:
      "Prima echipă africană ajunsă în semifinale, în 2022, după ce a eliminat Spania și Portugalia.",
  },
  Senegal: {
    titles: 0,
    finals: 0,
    bestFinish: "Sferturi (2002)",
    appearances: 4,
    confederation: CAF,
    nickname: "Leii din Teranga",
    blurb:
      "A șocat lumea la debut, în 2002, învingând campioana en-titre Franța și ajungând în sferturi.",
  },
  Ghana: {
    titles: 0,
    finals: 0,
    bestFinish: "Sferturi (2010)",
    appearances: 5,
    confederation: CAF,
    nickname: "Stelele Negre",
    blurb:
      "Aproape de prima semifinală africană în 2010, ratând un penalty în prelungiri cu Uruguay.",
  },
  Algeria: {
    titles: 0,
    finals: 0,
    bestFinish: "Optimi (2014)",
    appearances: 5,
    confederation: CAF,
    nickname: "Vulpile Deșertului",
    blurb:
      "A ajuns în optimi în 2014, unde a cedat doar în prelungiri cu viitoarea campioană Germania.",
  },
  Egipt: {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 4,
    confederation: CAF,
    nickname: "Faraonii",
    blurb:
      "Recordmenă a Cupei Africii (×7), dar nu a depășit încă grupele la Mondial.",
  },
  Tunisia: {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 7,
    confederation: CAF,
    nickname: "Vulturii din Cartagina",
    blurb:
      "În 1978 a fost prima echipă africană care a câștigat un meci la Mondial.",
  },
  "Africa de Sud": {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 4,
    confederation: CAF,
    nickname: "Bafana Bafana",
    blurb:
      "A organizat în 2010 primul Campionat Mondial găzduit pe continentul african.",
  },
  "Coasta de Fildes": {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 4,
    confederation: CAF,
    nickname: "Elefanții",
    blurb:
      "Generația de aur a fraților Touré și a lui Drogba nu a trecut totuși de grupe.",
  },
  "RD Congo": {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 2,
    confederation: CAF,
    nickname: "Leoparzii",
    blurb:
      "Ca Zair, în 1974, a fost prima țară din Africa subsahariană la un Mondial.",
  },
  "Capul Verde": {
    titles: 0,
    finals: 0,
    bestFinish: "Debut",
    appearances: 1,
    confederation: CAF,
    nickname: "Rechinii Albaștri",
    blurb:
      "Națiune insulară cu sub un milion de locuitori, la primul său Campionat Mondial în 2026.",
  },
  "Coreea de Sud": {
    titles: 0,
    finals: 0,
    bestFinish: "Locul 4 (2002)",
    appearances: 12,
    confederation: AFC,
    nickname: "Tigrii Asiei",
    blurb:
      "Locul 4 în 2002, cea mai bună clasare a unei echipe asiatice, ca țară co-gazdă.",
  },
  Japonia: {
    titles: 0,
    finals: 0,
    bestFinish: "Optimi (×4)",
    appearances: 8,
    confederation: AFC,
    nickname: "Samuraii Albaștri",
    blurb:
      "A ajuns de patru ori în optimi și a învins Germania și Spania în grupa din 2022.",
  },
  "Arabia Saudita": {
    titles: 0,
    finals: 0,
    bestFinish: "Optimi (1994)",
    appearances: 7,
    confederation: AFC,
    nickname: "Șoimii Verzi",
    blurb:
      "A învins Argentina, viitoarea campioană, în primul meci al Mondialului din 2022.",
  },
  Iran: {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 7,
    confederation: AFC,
    nickname: "Team Melli",
    blurb:
      "Una dintre cele mai constante echipe asiatice, dar încă fără o calificare în optimi.",
  },
  Australia: {
    titles: 0,
    finals: 0,
    bestFinish: "Optimi (2006, 2022)",
    appearances: 7,
    confederation: AFC,
    nickname: "Socceroos",
    blurb:
      "A trecut în 2006 din Oceania în confederația asiatică; optimi în 2006 și 2022.",
  },
  Irak: {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 2,
    confederation: AFC,
    nickname: "Leii Mesopotamiei",
    blurb:
      "Revine la Mondial după unica prezență din 1986; campioană a Asiei în 2007.",
  },
  Iordania: {
    titles: 0,
    finals: 0,
    bestFinish: "Debut",
    appearances: 1,
    confederation: AFC,
    nickname: "Nashama",
    blurb:
      "La primul său Campionat Mondial în 2026, după finala de Cupă a Asiei din 2024.",
  },
  Uzbekistan: {
    titles: 0,
    finals: 0,
    bestFinish: "Debut",
    appearances: 1,
    confederation: AFC,
    nickname: "Lupii Albi",
    blurb:
      "Debut istoric la Mondial în 2026, prima calificare din istoria țării.",
  },
  Qatar: {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 2,
    confederation: AFC,
    nickname: "Annabi",
    blurb:
      "Prima națiune din Orientul Mijlociu care a găzduit un Mondial, în 2022.",
  },
  "Noua Zeelanda": {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 3,
    confederation: OFC,
    nickname: "All Whites",
    blurb:
      "Singura echipă neînvinsă la Mondialul din 2010, deși eliminată în grupe.",
  },
  "Bosnia si Hertegovina": {
    titles: 0,
    finals: 0,
    bestFinish: "Faza grupelor",
    appearances: 2,
    confederation: UEFA,
    nickname: "Zmajevi",
    blurb:
      "A jucat la un singur Mondial, în 2014, după destrămarea Iugoslaviei.",
  },
};

export function countryInfo(name: string): CountryInfo | null {
  return COUNTRY_INFO[name] ?? null;
}
