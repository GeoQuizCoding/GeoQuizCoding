// Računanje zvjezdica. Pragovi su samo u content/rules.json (pravila.zvjezdice).
import type { Pravila } from '../sadrzaj/shema.ts'

export type BrojZvjezdica = 0 | 1 | 2 | 3

/**
 * Najveći broj zvjezdica čiji je prag (minPostotak) dosegnut; 0 ako nijedan nije.
 * Npr. uz pragove 50/70/90: 9/10 = 90 % -> 3, 7/10 -> 2, 5/10 -> 1, 4/10 -> 0.
 */
export function izracunajZvjezdice(tocnih: number, ukupno: number, pravila: Pravila): BrojZvjezdica {
  if (ukupno <= 0) return 0
  const postotak = (tocnih / ukupno) * 100
  let najvise: BrojZvjezdica = 0
  for (const prag of pravila.zvjezdice) {
    // Mala tolerancija da npr. 7/10 nije 69.99999 % zbog zaokruživanja.
    if (postotak + 1e-9 >= prag.minPostotak && prag.broj > najvise) najvise = prag.broj
  }
  return najvise
}
