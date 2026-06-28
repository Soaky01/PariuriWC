import { COUNTRY_INFO } from "@/lib/data/countries";

/**
 * One short "fun fact" per match, keyed by the seed match id (1..72).
 * Romanian, light, and meant to be true & widely-known trivia about the
 * teams / the fixture. Overlaid onto every Match at read time in the DAL
 * (see `attachFunFacts` in dal/data.ts), so it shows up no matter whether
 * data comes from the seed or Supabase.
 */
export const FUN_FACTS: Record<number, string> = {
  1: "Africa de Sud a organizat în 2010 primul Campionat Mondial găzduit pe continentul african.",
  2: "Coreea de Sud a ajuns până în semifinale la Mondialul din 2002, pe care l-a co-găzduit cu Japonia.",
  3: "Bosnia și Herțegovina a jucat la un singur Mondial, în 2014, după destrămarea Iugoslaviei.",
  4: "SUA va co-găzdui Mondialul din 2026 alături de Mexic și Canada.",
  5: "Qatar a fost prima națiune din Orientul Mijlociu care a găzduit un Campionat Mondial, în 2022.",
  6: "Brazilia este singura echipă care a participat la toate edițiile Campionatului Mondial.",
  7: "Scoția a jucat la opt Mondiale, dar nu a trecut niciodată de faza grupelor.",
  8: "Australia a trecut în 2006 din Oceania în confederația asiatică (AFC).",
  9: "Germania a câștigat Campionatul Mondial de patru ori, ultima dată în 2014.",
  10: "Olanda a pierdut trei finale de Mondial (1974, 1978, 2010) fără să cucerească vreodată trofeul.",
  11: "Coasta de Fildeș i-a avut în epoca de aur pe frații Yaya și Kolo Touré.",
  12: "Suedia a fost vicecampioană mondială în 1958, când a găzduit turneul, pierzând finala cu Brazilia lui Pelé.",
  13: "Spania a câștigat Mondialul în 2010, cu un gol al lui Iniesta în finală.",
  14: "Egiptul a fost prima echipă africană care a jucat la un Campionat Mondial, în 1934.",
  15: "Uruguay a câștigat primul Campionat Mondial din istorie, în 1930, pe teren propriu.",
  16: "Noua Zeelandă a încheiat Mondialul din 2010 neînvinsă, cu trei remize, dar tot a fost eliminată în grupe.",
  17: "Senegalul a învins Franța, campioana en-titre, chiar în meciul de deschidere al Mondialului din 2002.",
  18: "Irakul a câștigat surprinzător Cupa Asiei în 2007, în plin război.",
  19: "Argentina a cucerit al treilea titlu mondial în 2022, la turneul din Qatar, condusă de Lionel Messi.",
  20: "Iordania a ajuns pentru prima dată în finala Cupei Asiei în 2024.",
  21: "Portugalia a fost dusă în premieră în semifinale, la Mondialul din 1966, de legendarul Eusébio.",
  22: "Croația a eliminat Anglia în semifinalele Mondialului din 2018, ajungând apoi în finală.",
  23: "Ghana a fost la un penalty distanță de a deveni prima semifinalistă africană, în 2010.",
  24: "Uzbekistanul s-a calificat în 2026 la primul Campionat Mondial din istoria sa.",
  25: "Cehoslovacia, predecesoarea Cehiei, a jucat două finale de Mondial, în 1934 și 1962.",
  26: "Elveția a găzduit Campionatul Mondial din 1954, câștigat de Germania de Vest.",
  27: "Canada va fi una dintre cele trei țări gazdă ale Mondialului din 2026.",
  28: "Mexic va găzdui meciuri la al treilea său Mondial, după 1970 și 1986.",
  29: "SUA a ajuns în semifinale chiar la primul Mondial din istorie, în 1930.",
  30: "Marocul a devenit în 2022 prima echipă africană care a ajuns în semifinalele unui Mondial.",
  31: "Brazilia a câștigat de cinci ori Campionatul Mondial, mai mult decât orice altă națiune.",
  32: "Turcia a încheiat pe locul 3 la Mondialul din 2002, cea mai bună performanță a sa.",
  33: "Olanda a popularizat în anii '70 stilul de joc „fotbal total”.",
  34: "Germania a învins Brazilia cu 7-1 în semifinala Mondialului din 2014.",
  35: "Ecuador joacă acasă la Quito, pe un stadion aflat la peste 2.800 de metri altitudine.",
  36: "Japonia a învins Germania și Spania în grupă la Mondialul din 2022.",
  37: "Arabia Saudită a învins Argentina, viitoarea campioană, în primul meci al Mondialului din 2022.",
  38: "Belgia a terminat pe locul 3 la Mondialul din 2018, cea mai bună clasare din istoria sa.",
  39: "Capul Verde, arhipelag cu circa 500.000 de locuitori, s-a calificat pentru prima dată la un Mondial în 2026.",
  40: "Egiptul l-a avut ani la rând ca lider pe Mohamed Salah, starul lui Liverpool.",
  41: "Austria a ocupat locul 3 la Campionatul Mondial din 1954.",
  42: "Franța a câștigat Mondialul de două ori, în 1998 și 2018.",
  43: "Norvegia îl are în atac pe Erling Haaland, unul dintre cei mai prolifici marcatori ai lumii.",
  44: "Algeria a câștigat Cupa Africii pe Națiuni în 1990 și 2019.",
  45: "Cristiano Ronaldo este golgheterul all-time al naționalei Portugaliei și al meciurilor internaționale.",
  46: "Anglia a câștigat singurul său titlu mondial în 1966, pe teren propriu.",
  47: "Panama a jucat la primul său Campionat Mondial în 2018.",
  48: "Portarul columbian René Higuita a inventat celebra paradă „scorpionul”.",
  49: "Elveția s-a calificat la fiecare Campionat Mondial din 2006 încoace.",
  50: "Edin Džeko este cel mai bun marcator din istoria naționalei Bosniei.",
  51: "Brazilia și Scoția s-au întâlnit de patru ori la Mondial, iar brazilienii nu au pierdut niciodată.",
  52: "Haiti a jucat un singur Campionat Mondial, în 1974.",
  53: "Mexic a ajuns de două ori în sferturi de finală la Mondial, în 1970 și 1986, ambele acasă.",
  54: "Coreea de Sud are cele mai multe prezențe la Campionatul Mondial dintre toate națiunile asiatice.",
  55: "Curaçao este una dintre cele mai mici națiuni care s-au calificat vreodată la un Mondial.",
  56: "Germania a ajuns în finala a opt ediții de Campionat Mondial.",
  57: "Japonia s-a calificat la fiecare Campionat Mondial începând din 1998.",
  58: "Tunisia a fost prima echipă africană care a câștigat un meci la un Mondial, în 1978.",
  59: "SUA a co-găzduit deja Mondialul din 1994, care deține și azi recordul de spectatori.",
  60: "Paraguay a ajuns în sferturile Mondialului din 2010, cea mai bună performanță a sa.",
  61: "Franța a jucat finala la două dintre ultimele trei ediții ale Mondialului.",
  62: "Senegal a câștigat prima sa Cupă a Africii pe Națiuni în 2022.",
  63: "Arabia Saudită a ajuns în optimile Mondialului din 1994, la prima sa participare.",
  64: "Uruguay are două titluri mondiale deși are sub 3,5 milioane de locuitori.",
  65: "Iranul este una dintre cele mai constante prezențe asiatice la Mondial în ultimele decenii.",
  66: "„Generația de aur” a Belgiei i-a inclus pe De Bruyne, Hazard și Lukaku.",
  67: "Anglia a învins Panama cu 6-1 la Mondialul din 2018.",
  68: "Croația a cucerit medalia de bronz la primul său Mondial ca țară independentă, în 1998.",
  69: "James Rodríguez a fost golgheterul Mondialului din 2014, cu Columbia.",
  70: "RD Congo, pe atunci Zair, a fost prima echipă din Africa subsahariană la un Mondial, în 1974.",
  71: "Algeria a învins Germania de Vest la Mondialul din 1982, una dintre marile surprize ale turneului.",
  72: "Lionel Messi a câștigat de opt ori Balonul de Aur, un record absolut.",
};

export function funFact(matchId: number): string | null {
  return FUN_FACTS[matchId] ?? null;
}

/**
 * A single fun fact that rotates once per calendar day (stable within the day),
 * so the homepage can surface fresh trivia without it flickering on every render.
 */
export function factOfTheDay(now: Date = new Date()): { matchId: number; fact: string } {
  const ids = Object.keys(FUN_FACTS)
    .map(Number)
    .sort((a, b) => a - b);
  const dayNumber = Math.floor(now.getTime() / 86_400_000);
  const matchId = ids[dayNumber % ids.length];
  return { matchId, fact: FUN_FACTS[matchId] };
}

/**
 * Extra short trivia per team, keyed by the same Romanian team name as
 * `COUNTRY_INFO` (see lib/data/countries.ts). These are combined with each
 * country's headline `blurb` to give several rotating facts per team, used to
 * surface something relevant to whatever match is live right now.
 */
export const TEAM_FACTS: Record<string, string[]> = {
  Brazilia: [
    "Pelé este singurul fotbalist care a câștigat trei Campionate Mondiale (1958, 1962, 1970).",
    "Ronaldo «cel original» a marcat ambele goluri în finala câștigată cu Germania în 2002.",
  ],
  Germania: [
    "Miroslav Klose este golgheterul all-time al Campionatelor Mondiale, cu 16 goluri.",
    "A jucat trei finale de Mondial la rând, în 1982, 1986 și 1990.",
  ],
  Argentina: [
    "Lionel Messi a fost ales cel mai bun jucător al turneului în 2022.",
    "Diego Maradona a marcat Angliei în 1986 atât «Mâna lui Dumnezeu», cât și «Golul Secolului».",
  ],
  Franta: [
    "Kylian Mbappé a marcat un hat-trick în finala din 2022, pierdută totuși la penalty-uri.",
    "Zinédine Zidane a marcat două goluri în finala câștigată acasă în 1998.",
  ],
  Uruguay: [
    "Stadionul Centenario din Montevideo a găzduit prima finală mondială, în 1930.",
    "«Maracanazo» din 1950: Uruguay a învins Brazilia chiar pe Maracanã.",
  ],
  Spania: [
    "Spania a legat trei turnee majore: Euro 2008, Mondialul 2010 și Euro 2012.",
    "În 2010 a devenit campioană mondială deși pierduse primul meci din grupă.",
  ],
  Anglia: [
    "Geoff Hurst este singurul jucător cu hat-trick într-o finală de Campionat Mondial (1966).",
    "Harry Kane a fost golgheterul Mondialului din 2018, cu șase goluri.",
  ],
  Olanda: [
    "Johan Cruyff a dat numele celebrei mișcări «Cruyff turn», la Mondialul din 1974.",
    "A pierdut finalele din 1974 și 1978 chiar în fața gazdelor.",
  ],
  Suedia: [
    "Zlatan Ibrahimović este golgheterul all-time al naționalei Suediei.",
    "La Mondialul din 1994 Suedia a încheiat pe locul 3.",
  ],
  Croatia: [
    "Luka Modrić a câștigat Balonul de Aur în 2018, anul finalei mondiale.",
    "Davor Šuker a fost golgheterul Mondialului din 1998, la bronzul croat de la debut.",
  ],
  Belgia: [
    "Belgia a stat pe primul loc în clasamentul FIFA fără să câștige un trofeu major.",
    "În 2018 a revenit de la 0-2 cu Japonia în optimi și a eliminat apoi Brazilia.",
  ],
  Portugalia: [
    "Cristiano Ronaldo este primul jucător care a marcat la cinci Campionate Mondiale diferite.",
    "Eusébio a fost golgheterul Mondialului din 1966, cu nouă goluri.",
  ],
  Elvetia: [
    "Elveția nu a primit niciun gol în grupa Mondialului din 2006, dar a fost totuși eliminată.",
    "Găzduiește sediul FIFA, la Zürich.",
  ],
  Austria: [
    "Meciul Austria–Elveția din 1954 s-a terminat 7-5, recordul de goluri într-un meci de Mondial.",
    "«Wunderteam»-ul austriac a fost una dintre primele mari echipe ale Europei, în anii '30.",
  ],
  Cehia: [
    "Antonín Panenka a inventat celebra lovitură de penalty care îi poartă numele.",
    "Pavel Nedvěd a câștigat Balonul de Aur în 2003.",
  ],
  Scotia: [
    "Scoția a jucat primul meci internațional oficial din istorie, în 1872, cu Anglia (0-0).",
    "Hampden Park din Glasgow a fost ani la rând cel mai mare stadion din lume.",
  ],
  Norvegia: [
    "Erling Haaland, unul dintre cei mai prolifici atacanți ai lumii, debutează acum la Mondial.",
    "La Mondialul din 1998 Norvegia a învins Brazilia și a ajuns în optimi.",
  ],
  Turcia: [
    "Hakan Şükür a marcat în 2002 cel mai rapid gol din istoria Mondialelor: 11 secunde.",
    "Turcia a ajuns pe locul 3 la prima sa prezență din epoca modernă, în 2002.",
  ],
  Columbia: [
    "James Rodríguez a marcat în 2014 un gol-voleu ales golul turneului.",
    "Carlos Valderrama, cu părul inconfundabil, e una dintre legendele fotbalului columbian.",
  ],
  Ecuador: [
    "Ecuador joacă acasă la Quito, la peste 2.800 m altitudine — un avantaj notoriu.",
    "S-a calificat la trei dintre ultimele cinci Campionate Mondiale.",
  ],
  Paraguay: [
    "Portarul José Luis Chilavert marca din lovituri libere și penalty-uri.",
    "A ajuns în sferturi în 2010, eliminată la limită de viitoarea campioană Spania.",
  ],
  Mexic: [
    "S-a calificat în optimi la șapte ediții consecutive de Mondial (1994–2018).",
    "Stadionul Azteca va fi primul care găzduiește meciuri la trei Campionate Mondiale.",
  ],
  SUA: [
    "Mondialul din 1994, găzduit de SUA, deține și azi recordul de spectatori.",
    "În 1950 SUA a produs o mare surpriză, învingând Anglia cu 1-0.",
  ],
  Canada: [
    "Canada și-a marcat primul gol din istoria Campionatelor Mondiale abia în 2022.",
    "Este, alături de SUA și Mexic, gazda primului Mondial cu 48 de echipe.",
  ],
  Panama: [
    "Calificarea din 2018 a fost sărbătorită în Panama cu o zi liberă națională.",
    "Și-a marcat primul gol mondial în 2018, prin veteranul Felipe Baloy.",
  ],
  Curacao: [
    "Cu sub 200.000 de locuitori, e printre cele mai mici națiuni calificate vreodată.",
    "Insula din Caraibe a făcut parte cândva din selecționata Antilelor Olandeze.",
  ],
  Haiti: [
    "La unicul său Mondial, în 1974, Haiti a deschis scorul în poarta lui Dino Zoff.",
    "Revine la Mondial după o pauză de peste 50 de ani.",
  ],
  Maroc: [
    "În 2022 a eliminat pe rând Belgia, Spania și Portugalia, ajungând în semifinale.",
    "Portarul Yassine Bono a fost erou la loviturile de departajare din 2022.",
  ],
  Senegal: [
    "La debutul din 2002 a învins campioana mondială Franța în meciul de deschidere.",
    "Sadio Mané este una dintre marile vedete ale «Leilor din Teranga».",
  ],
  Ghana: [
    "Asamoah Gyan a ratat un penalty în prelungirile sfertului din 2010 cu Uruguay.",
    "Ghana a câștigat de patru ori Cupa Africii pe Națiuni.",
  ],
  Algeria: [
    "În 1982 a învins Germania de Vest, dar a fost eliminată după «rușinea de la Gijón».",
    "A câștigat Cupa Africii în 1990 (acasă) și 2019.",
  ],
  Egipt: [
    "Mohamed Salah, starul lui Liverpool, este liderul actual al «Faraonilor».",
    "Este recordmena Cupei Africii, cu șapte trofee.",
  ],
  Tunisia: [
    "În 1978 a devenit prima echipă africană cu o victorie la Campionatul Mondial.",
    "S-a calificat la șase ediții de Mondial.",
  ],
  "Africa de Sud": [
    "În 2010 a organizat primul Mondial de pe continentul african, în ritm de vuvuzele.",
    "Golul de deschidere al lui Siphiwe Tshabalala a aprins turneul din 2010.",
  ],
  "Coasta de Fildes": [
    "Didier Drogba este golgheterul all-time și simbolul naționalei.",
    "Frații Yaya și Kolo Touré au format o generație de aur care n-a trecut însă de grupe.",
  ],
  "RD Congo": [
    "Ca Zair, în 1974, a fost prima țară din Africa subsahariană la un Mondial.",
    "A câștigat de două ori Cupa Africii (1968 și 1974).",
  ],
  "Capul Verde": [
    "Arhipelag cu sub un milion de locuitori, debutează la Mondial în 2026.",
    "«Rechinii Albaștri» au urcat spectaculos în clasamentul FIFA în ultimul deceniu.",
  ],
  "Coreea de Sud": [
    "În 2002, ca țară co-gazdă, a ajuns în semifinale, eliminând Italia și Spania.",
    "Son Heung-min, starul lui Tottenham, este căpitanul actual.",
  ],
  Japonia: [
    "În grupa din 2022 a învins atât Germania, cât și Spania.",
    "Suporterii japonezi sunt celebri pentru că strâng gunoiul din tribune după meciuri.",
  ],
  "Arabia Saudita": [
    "În 2022 a învins Argentina, viitoarea campioană, cu 2-1.",
    "Saeed Al-Owairan a marcat în 1994 un gol-solo memorabil.",
  ],
  Iran: [
    "Iranul a învins SUA cu 2-1 la Mondialul din 1998.",
    "Este una dintre cele mai constante prezențe asiatice la Mondial.",
  ],
  Australia: [
    "S-a calificat în 2006 printr-un baraj dramatic cu Uruguay, la penalty-uri.",
    "A trecut în 2006 din Oceania în confederația asiatică (AFC).",
  ],
  Irak: [
    "Irakul a câștigat Cupa Asiei în 2007, în plin război — o poveste emoționantă.",
    "Revine la Mondial după unica prezență din 1986.",
  ],
  Iordania: [
    "A ajuns în premieră în finala Cupei Asiei în 2024.",
    "2026 marchează primul său Campionat Mondial.",
  ],
  Uzbekistan: [
    "Debutează la Mondial în 2026, prima calificare din istoria țării.",
    "Înainte de 1991 jucătorii săi evoluau pentru selecționata sovietică.",
  ],
  Qatar: [
    "A câștigat Cupa Asiei în 2019 și 2023.",
    "A fost prima națiune din Orientul Mijlociu care a găzduit un Mondial, în 2022.",
  ],
  "Noua Zeelanda": [
    "A încheiat Mondialul din 2010 neînvinsă, cu trei remize, dar tot eliminată în grupe.",
    "Domină confederația Oceaniei, pe care o câștigă aproape constant.",
  ],
  "Bosnia si Hertegovina": [
    "Edin Džeko este golgheterul all-time al naționalei.",
    "A jucat la un singur Mondial, în 2014, după destrămarea Iugoslaviei.",
  ],
};

/** All facts we know about a team: its country blurb plus the extra trivia. */
export function teamFacts(team: string): string[] {
  const blurb = COUNTRY_INFO[team]?.blurb;
  const extra = TEAM_FACTS[team] ?? [];
  return blurb ? [blurb, ...extra] : extra;
}

/**
 * A fact tied to a specific (usually live) match: picks from the pooled trivia
 * of both teams, stable within the calendar day so it doesn't flicker. Returns
 * null when we have nothing for either side (caller falls back to the daily fact).
 */
export function factForMatch(
  home: string,
  away: string,
  now: Date = new Date()
): string | null {
  const pool = [...teamFacts(home), ...teamFacts(away)];
  if (pool.length === 0) return null;
  const dayNumber = Math.floor(now.getTime() / 86_400_000);
  return pool[dayNumber % pool.length];
}
