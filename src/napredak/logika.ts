// Čiste funkcije nad napretkom (bez localStorage i bez Reacta), s testovima.
import type { BrojZvjezdica } from '../igra/zvjezdice.ts'
import type { Napredak } from './tipovi.ts'

export interface RezultatBiljezenja {
  napredak: Napredak // novi objekt; ulazni se ne mijenja
  noviRekord: boolean // država je već igrana, a ovaj rezultat je bolji od prijašnjeg najboljeg
  prijasnjeZvjezdice: number // zvjezdice države prije ove igre (0 ako nije igrana)
}

/**
 * Zabilježi jednu odigranu igru. Zvjezdice i najbolji rezultat samo rastu (lošija igra ništa ne oduzima),
 * brojIgranja se poveća za 1, zadnjeIgrano postaje `sada`.
 * Rezultati se uspoređuju u postotku, jer kviz može imati različit broj pitanja.
 */
export function zabiljeziRezultat(
  n: Napredak,
  iso: string,
  tocnih: number,
  ukupno: number,
  zvjezdice: BrojZvjezdica,
  sada: Date,
): RezultatBiljezenja {
  const prije = n.drzave[iso]
  const postotak = ukupno > 0 ? tocnih / ukupno : 0
  const prijasnjiPostotak = prije && prije.ukupnoPitanja > 0 ? prije.najboljiRezultat / prije.ukupnoPitanja : 0
  const bolji = !prije || postotak > prijasnjiPostotak

  const novo = {
    zvjezdice: Math.max(prije?.zvjezdice ?? 0, zvjezdice) as BrojZvjezdica,
    najboljiRezultat: bolji ? tocnih : prije.najboljiRezultat,
    ukupnoPitanja: bolji ? ukupno : prije.ukupnoPitanja,
    brojIgranja: (prije?.brojIgranja ?? 0) + 1,
    zadnjeIgrano: sada.toISOString(),
  }

  return {
    napredak: { ...n, drzave: { ...n.drzave, [iso]: novo } },
    noviRekord: prije !== undefined && postotak > prijasnjiPostotak,
    prijasnjeZvjezdice: prije?.zvjezdice ?? 0,
  }
}

/** Zbroj zvjezdica svih država (to otključava kontinente). */
export function ukupnoZvjezdica(n: Napredak): number {
  return Object.values(n.drzave).reduce((zbroj, d) => zbroj + d.zvjezdice, 0)
}

/** Zvjezdice jedne države (0 ako nije igrana). */
export function zvjezdiceDrzave(n: Napredak, iso: string): number {
  return n.drzave[iso]?.zvjezdice ?? 0
}
