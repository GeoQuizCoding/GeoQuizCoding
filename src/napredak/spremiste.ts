// JEDINO mjesto koje dira localStorage. Kad igru zapakiramo za mobitel (Capacitor),
// mijenja se samo ova datoteka (npr. Capacitor Preferences), ostatak igre ostaje isti.
// Ništa ovdje ne smije srušiti igru: pokvaren ili nedostupan zapis znači prazan napredak.
import { NapredakShema, prazanNapredak, type Napredak } from './tipovi.ts'

export const KLJUC_NAPRETKA = 'osvajanje-svijeta:napredak:v1'

/** Učita napredak. Ako zapisa nema, ako je pokvaren ili nepoznate verzije: prazan napredak (nikad ne baca grešku). */
export function ucitajNapredak(): Napredak {
  let zapis: string | null
  try {
    zapis = globalThis.localStorage.getItem(KLJUC_NAPRETKA)
  } catch (greska) {
    console.warn('Spremište preglednika nije dostupno, napredak se neće pamtiti.', greska)
    return prazanNapredak()
  }
  if (zapis === null) return prazanNapredak()

  let podaci: unknown
  try {
    podaci = JSON.parse(zapis)
  } catch {
    console.warn('Spremljeni napredak nije ispravan JSON, krećemo ispočetka.')
    return prazanNapredak()
  }

  const r = NapredakShema.safeParse(podaci)
  if (!r.success) {
    console.warn('Spremljeni napredak nema očekivani oblik ili verziju, krećemo ispočetka.', r.error.issues)
    return prazanNapredak()
  }
  return r.data
}

/** Spremi napredak. Ako ne uspije (privatni način, puna memorija), igra radi dalje bez pamćenja. */
export function spremiNapredak(n: Napredak): void {
  try {
    globalThis.localStorage.setItem(KLJUC_NAPRETKA, JSON.stringify(n))
  } catch (greska) {
    console.warn('Napredak nije spremljen.', greska)
  }
}

/** Obriše spremljeni napredak. */
export function obrisiNapredak(): void {
  try {
    globalThis.localStorage.removeItem(KLJUC_NAPRETKA)
  } catch (greska) {
    console.warn('Napredak nije obrisan.', greska)
  }
}

// Jezik sučelja spremamo pod ZASEBNIM ključem, ne u zapis napretka: zapis napretka zasad
// nema nadogradnju (verzija 1), pa bi novo polje u njemu svim igračima obrisalo zvjezdice.
export const KLJUC_JEZIKA = 'osvajanje-svijeta:jezik'

/** Jezik koji je igrač zadnji odabrao (kao tekst, neprovjeren), ili null ako ga nema. */
export function ucitajJezik(): string | null {
  try {
    return globalThis.localStorage.getItem(KLJUC_JEZIKA)
  } catch {
    return null
  }
}

/** Zapamti odabrani jezik. Ako ne uspije, igra radi dalje (jezik se samo neće pamtiti). */
export function spremiJezik(jezik: string): void {
  try {
    globalThis.localStorage.setItem(KLJUC_JEZIKA, jezik)
  } catch (greska) {
    console.warn('Jezik nije spremljen.', greska)
  }
}
