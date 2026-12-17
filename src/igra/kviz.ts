// Priprema kviza: iz sadržaja države uzme pitanja, prevede ih na odabrani jezik,
// izmiješa redoslijed pitanja i odgovora i preračuna indeks točnog odgovora.
import type { Drzava, Jezik, Pitanje, Pravila } from '../sadrzaj/shema.ts'
import { promijesaj, type Rng } from './nasumicno.ts'

/** Pitanje spremno za prikaz: već na odabranom jeziku, odgovori izmiješani. */
export interface PitanjeUKvizu {
  id: string
  tip: Pitanje['tip']
  kategorija: Pitanje['kategorija']
  tekst: string
  odgovori: string[]
  tocan: number // indeks točnog odgovora u (izmiješanom) nizu odgovori
}

/** Jedno pitanje na odabranom jeziku. Višestruki izbor miješa odgovore; točno/netočno ne (Točno je uvijek prvo). */
export function pripremiPitanje(p: Pitanje, jezik: Jezik, rng: Rng = Math.random): PitanjeUKvizu {
  const izvorni = p.odgovori[jezik]
  // Miješamo indekse, ne tekstove, pa je lako naći gdje je završio točan odgovor.
  const redoslijed = p.tip === 'visestruki' ? promijesaj(izvorni.map((_, i) => i), rng) : izvorni.map((_, i) => i)
  return {
    id: p.id,
    tip: p.tip,
    kategorija: p.kategorija,
    tekst: p.tekst[jezik],
    odgovori: redoslijed.map((i) => izvorni[i]),
    tocan: redoslijed.indexOf(p.tocan),
  }
}

/** Nasumično odabere min(pravila.pitanjaPoKvizu, broj pitanja) pitanja i pripremi ih. */
export function pripremiKviz(drzava: Drzava, pravila: Pravila, jezik: Jezik, rng: Rng = Math.random): PitanjeUKvizu[] {
  const broj = Math.min(pravila.pitanjaPoKvizu, drzava.pitanja.length)
  return promijesaj(drzava.pitanja, rng)
    .slice(0, broj)
    .map((p) => pripremiPitanje(p, jezik, rng))
}
