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
