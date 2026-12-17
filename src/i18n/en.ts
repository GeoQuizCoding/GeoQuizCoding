// Svi tekstovi sučelja na engleskom. Oblik mora biti isti kao u hr.ts (tip Tekstovi):
// ako ovdje nedostaje ključ ili funkcija ima druge argumente, `npm run typecheck` javlja grešku.
// Engleski nema padeže, pa su rečenice s kontinentima jednostavnije nego u hrvatskom.
import type { KodKontinenta } from '../karta/tipovi.ts'
import type { Tekstovi } from './hr.ts'

const KONTINENTI: Record<KodKontinenta, string> = {
  EU: 'Europe',
  AS: 'Asia',
  AF: 'Africa',
  NA: 'North America',
  SA: 'South America',
  OC: 'Oceania',
  AN: 'Antarctica',
}

/** "Asia", "North and South America", "Asia, Africa and Oceania". */
function spojiKontinente(kodovi: KodKontinenta[]): string {
  if (kodovi.length === 2 && kodovi.includes('NA') && kodovi.includes('SA')) return 'North and South America'
  const nazivi = kodovi.map((k) => KONTINENTI[k])
  return nazivi.length <= 1 ? (nazivi[0] ?? '') : `${nazivi.slice(0, -1).join(', ')} and ${nazivi[nazivi.length - 1]}`
}

/** "1 more star", "2 more stars". */
const josZvjezdica = (n: number) => `${n} more ${n === 1 ? 'star' : 'stars'}`

export const en: Tekstovi = {
  aplikacija: {
    naslov: 'Conquer the World',
  },
  karta: {
    naslov: 'World map',
    opis: 'Pick a country and conquer it with knowledge.',
    uputa: 'Zoom with the mouse wheel or two fingers, drag to move.',
    ucitavam: 'Loading the map...',
    greska: 'The map did not load. Check your connection and try again.',
    pokusajPonovno: 'Try again',
    opisKarte: 'World map, countries coloured by continent',
    povecaj: 'Zoom in',
    smanji: 'Zoom out',
    cijeliSvijet: 'Show the whole world',
    legenda: 'Continents',
    ukupnoZvjezdica: (n: number) => `Total stars: ${n}`,
    cilj: (nedostaje: number, kodovi: KodKontinenta[]) => `${nedostaje} more ★ to ${spojiKontinente(kodovi)}`,
    sveOtkljucano: 'Everything unlocked!',
    zakljucano: (nedostaje: number, kod: KodKontinenta) =>
      `Locked: collect ${josZvjezdica(nedostaje)} to unlock ${spojiKontinente([kod])}.`,
    izvanIgre: 'This area is not part of the game.',
    uskoro: (naziv: string) => `${naziv}: questions coming soon.`,
    naslovZakljucano: (naziv: string) => `${naziv} (locked)`,
    naslovUskoro: (naziv: string) => `${naziv} (coming soon)`,
    naslovSaZvjezdicama: (naziv: string, zvjezdice: number, od: number) =>
      `${naziv} ${'★'.repeat(zvjezdice)}${'☆'.repeat(Math.max(0, od - zvjezdice))}`,
    legendaZakljucano: 'locked',
    legendaOsvojeno: 'Conquered (1-3 ★)',
    legendaUskoro: 'Coming soon (no questions yet)',
    postavke: 'Settings',
    obrisiNapredak: 'Delete progress',
    obrisiNaslov: 'Delete all progress?',
    obrisiOpis: 'All stars and conquered countries will be deleted. This cannot be undone.',
    obrisiDa: 'Yes, delete',
    obrisiNe: 'Cancel',
    obrisano: 'Progress deleted.',
    zatvori: 'Close',
    jezik: 'Language',
  },
  kontinenti: KONTINENTI,
  kviz: {
    uskoro: 'Coming soon',
    uskoroOpis: (naziv: string) => `We are still preparing questions about ${naziv}.`,
    natrag: 'Back to the map',
    brojPitanja: (redni: number, ukupno: number) => `Question ${redni} / ${ukupno}`,
    napredak: 'Quiz progress',
    tocno: 'Correct!',
    tocanOznaka: 'correct answer',
    kriviOznaka: 'your answer, incorrect',
    netocno: (tocanOdgovor: string) => `Incorrect, the right answer is: ${tocanOdgovor}`,
    dalje: 'Next',
    pogledajRezultat: 'See the result',
    odustani: 'Quit',
    potvrdaNaslov: 'Quit the quiz?',
    potvrdaOpis: 'This attempt will not count.',
    potvrdaDa: 'Yes, quit',
    potvrdaNe: 'Keep playing',
  },
  kategorije: {
    hrana: 'Food',
    glazba: 'Music',
    povijest: 'History',
    znamenitosti: 'Landmarks',
    obicaji: 'Customs',
    sport: 'Sport',
    priroda: 'Nature',
    geografija: 'Geography',
  },
  rezultat: {
    naslov: (naziv: string) => `Result: ${naziv}`,
    tocnih: (tocnih: number, ukupno: number) => `${tocnih} / ${ukupno} correct`,
    zvjezdice: (broj: number, od: number) => `${broj} of ${od} stars`,
    poruke: ['Done! Try again.', 'A good start!', 'Very good!', 'Excellent, the country is yours!'],
    znateLiDa: 'Did you know...',
    igrajPonovno: 'Play again',
    natrag: 'Back to the map',
    noviRekord: 'New record!',
    zadrzano: (zvjezdice: number) => `The country keeps your best result: ${'★'.repeat(zvjezdice)}`,
    otkljucano: (kodovi: KodKontinenta[]) => `🔓 You unlocked ${spojiKontinente(kodovi)}!`,
  },
  greska: {
    naslov: 'Something went wrong',
    opis: 'This part of the game could not be shown. Your progress is saved.',
    natragNaKartu: 'Back to the map',
    ucitajPonovno: 'Reload',
  },
}
