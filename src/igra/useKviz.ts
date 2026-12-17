// Stanje jednog kviza: koja su pitanja, gdje smo, što je igrač odabrao i koliko je točnih.
// Kviz se priprema JEDNOM pri ulasku na ekran (inicijalizator useState), ne pri svakom renderu.
import { useState } from 'react'
import type { Drzava, Jezik, Pravila } from '../sadrzaj/shema.ts'
import { pripremiKviz, type PitanjeUKvizu } from './kviz.ts'

export interface StanjeKviza {
  pitanja: PitanjeUKvizu[]
  indeks: number
  odabraniOdgovor: number | null
  brojTocnih: number
}

export function useKviz(drzava: Drzava, pravila: Pravila, jezik: Jezik) {
  const [stanje, setStanje] = useState<StanjeKviza>(() => ({
    pitanja: pripremiKviz(drzava, pravila, jezik),
    indeks: 0,
    odabraniOdgovor: null,
    brojTocnih: 0,
  }))

  const pitanje = stanje.pitanja[stanje.indeks]
  const odgovoreno = stanje.odabraniOdgovor !== null
  const zadnje = stanje.indeks === stanje.pitanja.length - 1

  /** Igrač je odabrao odgovor i. Drugi klik na isto pitanje se ignorira. */
  function odgovori(i: number) {
    setStanje((s) => {
      if (s.odabraniOdgovor !== null) return s
      const tocno = i === s.pitanja[s.indeks].tocan
      return { ...s, odabraniOdgovor: i, brojTocnih: s.brojTocnih + (tocno ? 1 : 0) }
    })
  }

  /** Prelazak na sljedeće pitanje (samo nakon odgovora, i ne dalje od zadnjeg). */
  function dalje() {
    setStanje((s) =>
      s.odabraniOdgovor === null || s.indeks >= s.pitanja.length - 1
        ? s
        : { ...s, indeks: s.indeks + 1, odabraniOdgovor: null },
    )
  }

  return {
    pitanje,
    indeks: stanje.indeks,
    ukupno: stanje.pitanja.length,
    odabraniOdgovor: stanje.odabraniOdgovor,
    brojTocnih: stanje.brojTocnih,
    odgovoreno,
    zadnje,
    odgovori,
    dalje,
  }
}
