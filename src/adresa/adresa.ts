// Prevođenje između adrese stranice (dio iza #) i ekrana koji treba prikazati.
// Čiste funkcije bez preglednika, da se mogu testirati (kao parse/format par u Pythonu).
//
// Oblici adrese:
//   #/            karta (i prazna adresa)
//   #/kviz/HR     kviz za državu HR (ovo se može podijeliti kao poveznica)
//   #/rezultat/HR rezultat; podaci rezultata nisu u adresi, pa osvježavanje vraća na kartu

export type Mjesto =
  | { vrsta: 'karta' }
  | { vrsta: 'kviz'; iso: string }
  | { vrsta: 'rezultat'; iso: string }

const ISO = /^[A-Z]{2}$/

/** Iz `location.hash` (npr. "#/kviz/hr") izvuci mjesto. Sve nepoznato je karta. */
export function procitajAdresu(hash: string): Mjesto {
  const dijelovi = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  if (dijelovi.length !== 2) return { vrsta: 'karta' }
  const [vrsta, kod] = dijelovi
  let iso: string
  try {
    iso = decodeURIComponent(kod).toUpperCase()
  } catch {
    return { vrsta: 'karta' } // pokvaren %-zapis u adresi
  }
  if (!ISO.test(iso)) return { vrsta: 'karta' }
  if (vrsta === 'kviz' || vrsta === 'rezultat') return { vrsta, iso }
  return { vrsta: 'karta' }
}

/** Obrnuto od procitajAdresu: mjesto u adresu za `history.pushState`. */
export function napisiAdresu(mjesto: Mjesto): string {
  return mjesto.vrsta === 'karta' ? '#/' : `#/${mjesto.vrsta}/${mjesto.iso}`
}
