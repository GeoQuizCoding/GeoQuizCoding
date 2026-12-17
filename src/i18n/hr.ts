// Svi tekstovi koje korisnik vidi, na hrvatskom. Ovaj rječnik je "glavni": njegov oblik
// (tip Tekstovi) mora imati i svaki drugi jezik (en.ts), inače provjera tipova ne prolazi.
// Komponente ne uvoze ovu datoteku izravno, nego tekstove dobivaju preko useJezik() (jezik.tsx),
// pa igrač vidi jezik koji je sam odabrao.
import type { KodKontinenta } from '../karta/tipovi.ts'
import type { Kategorija } from '../sadrzaj/shema.ts'

/**
 * Hrvatska množina: 1 pitanje, 2-4 pitanja, 5+ pitanja (11-14 uvijek kao 5+).
 * Vraća broj i riječ, npr. mnozina(3, 'pitanje', 'pitanja', 'pitanja') -> "3 pitanja".
 */
export function mnozina(n: number, jedan: string, dva: string, pet: string): string {
  const d = n % 10
  const s = n % 100
  const rijec = d === 1 && s !== 11 ? jedan : d >= 2 && d <= 4 && (s < 12 || s > 14) ? dva : pet
  return `${n} ${rijec}`
}

// Padeži kontinenata za rečenice ("do Azije", "za Aziju", "Otključao si Aziju").
const GENITIV: Record<KodKontinenta, string> = {
  EU: 'Europe', AS: 'Azije', AF: 'Afrike', NA: 'Sjeverne Amerike', SA: 'Južne Amerike', OC: 'Oceanije', AN: 'Antarktike',
}
const AKUZATIV: Record<KodKontinenta, string> = {
  EU: 'Europu', AS: 'Aziju', AF: 'Afriku', NA: 'Sjevernu Ameriku', SA: 'Južnu Ameriku', OC: 'Oceaniju', AN: 'Antarktiku',
}

/** Spoji nazive s "i"; Sjeverna i Južna Amerika zajedno: "Sjeverne i Južne Amerike". */
function spojiKontinente(kodovi: KodKontinenta[], padez: Record<KodKontinenta, string>): string {
  const nazivi = kodovi.map((k) => padez[k])
  if (kodovi.length === 2 && kodovi.includes('NA') && kodovi.includes('SA')) {
    return padez === GENITIV ? 'Sjeverne i Južne Amerike' : 'Sjevernu i Južnu Ameriku'
  }
  return nazivi.length <= 1 ? (nazivi[0] ?? '') : `${nazivi.slice(0, -1).join(', ')} i ${nazivi[nazivi.length - 1]}`
}
const kontinentiGenitiv = (kodovi: KodKontinenta[]) => spojiKontinente(kodovi, GENITIV)
const kontinentiAkuzativ = (kodovi: KodKontinenta[]) => spojiKontinente(kodovi, AKUZATIV)

export const hr = {
  aplikacija: {
    naslov: 'Osvajanje svijeta',
  },
  karta: {
    naslov: 'Karta svijeta',
    opis: 'Odaberi državu i osvoji je znanjem.',
    uputa: 'Povećaj kotačićem ili prstima, povuci za pomicanje.',
    ucitavam: 'Učitavam kartu...',
    greska: 'Karta se nije učitala. Provjeri vezu i pokušaj ponovno.',
    pokusajPonovno: 'Pokušaj ponovno',
    opisKarte: 'Karta svijeta, države obojene po kontinentima',
    povecaj: 'Povećaj kartu',
    smanji: 'Smanji kartu',
    cijeliSvijet: 'Prikaži cijeli svijet',
    legenda: 'Kontinenti',
    // Korak 5: karta kao ploča igre
    ukupnoZvjezdica: (n: number) => `Ukupno zvjezdica: ${n}`,
    cilj: (nedostaje: number, kodovi: KodKontinenta[]) => `Još ${nedostaje} ★ do ${kontinentiGenitiv(kodovi)}`,
    sveOtkljucano: 'Sve otključano!',
    zakljucano: (nedostaje: number, kod: KodKontinenta) =>
      `Zaključano: skupi još ${nedostaje} ★ za ${kontinentiAkuzativ([kod])}.`,
    izvanIgre: 'Ovo područje nije u igri.',
    uskoro: (naziv: string) => `${naziv}: pitanja uskoro.`,
    naslovZakljucano: (naziv: string) => `${naziv} (zaključano)`,
    naslovUskoro: (naziv: string) => `${naziv} (uskoro)`,
    // npr. "Hrvatska ★★☆"
    naslovSaZvjezdicama: (naziv: string, zvjezdice: number, od: number) =>
      `${naziv} ${'★'.repeat(zvjezdice)}${'☆'.repeat(Math.max(0, od - zvjezdice))}`,
    legendaZakljucano: 'zaključano',
    legendaOsvojeno: 'Osvojeno (1-3 ★)',
    legendaUskoro: 'Uskoro (još bez pitanja)',
    postavke: 'Postavke',
    obrisiNapredak: 'Obriši napredak',
    obrisiNaslov: 'Obrisati sav napredak?',
    obrisiOpis: 'Sve zvjezdice i osvojene države bit će izbrisane. To se ne može vratiti.',
    obrisiDa: 'Da, obriši',
    obrisiNe: 'Odustani',
    obrisano: 'Napredak je obrisan.',
    zatvori: 'Zatvori',
    jezik: 'Jezik',
  },
  kontinenti: {
    EU: 'Europa',
    AS: 'Azija',
    AF: 'Afrika',
    NA: 'Sjeverna Amerika',
    SA: 'Južna Amerika',
    OC: 'Oceanija',
    AN: 'Antarktika',
  } satisfies Record<KodKontinenta, string>,
  kviz: {
    uskoro: 'Uskoro',
    uskoroOpis: (naziv: string) => `Pitanja za državu ${naziv} još pripremamo.`,
    natrag: 'Natrag na kartu',
    // npr. "Pitanje 3 / 10"
    brojPitanja: (redni: number, ukupno: number) => `Pitanje ${redni} / ${ukupno}`,
    napredak: 'Napredak kviza',
    tocno: 'Točno!',
    tocanOznaka: 'točan odgovor',
    kriviOznaka: 'tvoj odgovor, netočan',
    netocno: (tocanOdgovor: string) => `Netočno, točan odgovor je: ${tocanOdgovor}`,
    dalje: 'Dalje',
    pogledajRezultat: 'Pogledaj rezultat',
    odustani: 'Odustani',
    potvrdaNaslov: 'Odustati od kviza?',
    potvrdaOpis: 'Ovaj pokušaj se neće računati.',
    potvrdaDa: 'Da, odustani',
    potvrdaNe: 'Nastavi kviz',
  },
  kategorije: {
    hrana: 'Hrana',
    glazba: 'Glazba',
    povijest: 'Povijest',
    znamenitosti: 'Znamenitosti',
    obicaji: 'Običaji',
    sport: 'Sport',
    priroda: 'Priroda',
    geografija: 'Geografija',
  } satisfies Record<Kategorija, string>,
  rezultat: {
    naslov: (naziv: string) => `Rezultat: ${naziv}`,
    // npr. "8 / 10 točnih"
    tocnih: (tocnih: number, ukupno: number) => `${tocnih} / ${ukupno} točnih`,
    zvjezdice: (broj: number, od: number) => `${broj} od ${od} zvjezdice`,
    // Poruka prema broju zvjezdica (indeks = broj zvjezdica).
    poruke: ['Gotovo! Pokušaj ponovno.', 'Dobar početak!', 'Vrlo dobro!', 'Odlično, država je tvoja!'] as [string, string, string, string],
    znateLiDa: 'Znate li da...',
    igrajPonovno: 'Igraj ponovno',
    natrag: 'Natrag na kartu',
    noviRekord: 'Novi rekord!',
    // Kad je igra lošija od najbolje: država zadržava stare zvjezdice.
    zadrzano: (zvjezdice: number) => `Država zadržava najbolji rezultat: ${'★'.repeat(zvjezdice)}`,
    otkljucano: (kodovi: KodKontinenta[]) => `🔓 Otključao si ${kontinentiAkuzativ(kodovi)}!`,
  },
  // Zamjenski ekran kad se dio igre sruši (komponente/ZastitaOdPada.tsx).
  greska: {
    naslov: 'Nešto je pošlo po zlu',
    opis: 'Ovaj dio igre se nije uspio prikazati. Tvoj napredak je spremljen.',
    natragNaKartu: 'Natrag na kartu',
    ucitajPonovno: 'Učitaj ponovno',
  },
}

/** Oblik rječnika tekstova: svaki jezik mora imati iste ključeve i iste funkcije. */
export type Tekstovi = typeof hr
