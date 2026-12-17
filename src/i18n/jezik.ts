// Odabir jezika sučelja. Python usporedba: TEKSTOVI je dict {'hr': hr, 'en': en},
// a useJezik() je kao globalna varijabla "trenutni jezik" koju svaki ekran pita
// umjesto da sam uvozi hr.ts. Kad igrač promijeni jezik, React ponovno nacrta sve ekrane.
import { createContext, useContext } from 'react'
import { JEZICI, type Jezik } from '../sadrzaj/shema.ts'
import { en } from './en.ts'
import { hr, type Tekstovi } from './hr.ts'

/** Rječnik tekstova za svaki podržani jezik. Novi jezik = nova datoteka + jedan red ovdje. */
export const TEKSTOVI: Record<Jezik, Tekstovi> = { hr, en }

/** Ime jezika na samom tom jeziku, za izbornik ("Hrvatski", "English"). */
export const NAZIVI_JEZIKA: Record<Jezik, string> = { hr: 'Hrvatski', en: 'English' }

export function jeJezik(x: unknown): x is Jezik {
  return typeof x === 'string' && (JEZICI as readonly string[]).includes(x)
}

/**
 * Jezik s kojim igra kreće, redom:
 * 1. onaj koji je igrač već odabrao (spremljen), ako je podržan;
 * 2. jezik preglednika ("en-US" -> "en"), ako je podržan;
 * 3. zadani jezik iz content/rules.json.
 */
export function pocetniJezik(
  spremljeni: string | null,
  jeziciPreglednika: readonly string[],
  podrzani: readonly Jezik[],
  zadani: Jezik,
): Jezik {
  if (jeJezik(spremljeni) && podrzani.includes(spremljeni)) return spremljeni
  for (const oznaka of jeziciPreglednika) {
    const osnovni = oznaka.toLowerCase().split('-')[0]
    // Bosanski i srpski (latinica) igrač razumije hrvatsko sučelje bolje nego englesko.
    const blizak = osnovni === 'bs' || osnovni === 'sr' ? 'hr' : osnovni
    if (jeJezik(blizak) && podrzani.includes(blizak)) return blizak
  }
  return zadani
}

export interface StanjeJezika {
  jezik: Jezik
  /** Tekstovi sučelja na odabranom jeziku. */
  t: Tekstovi
  postaviJezik: (jezik: Jezik) => void
}

// Zadana vrijednost vrijedi samo izvan <JezikProvider> (npr. u testovima): hrvatski.
export const JezikKontekst = createContext<StanjeJezika>({ jezik: 'hr', t: hr, postaviJezik: () => {} })

/** Trenutni jezik i tekstovi na njemu. Koristi se u svakom ekranu umjesto izravnog uvoza hr.ts. */
export function useJezik(): StanjeJezika {
  return useContext(JezikKontekst)
}
