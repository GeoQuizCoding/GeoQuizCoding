// React hook: napredak se učita jednom (pri pokretanju) i sprema nakon svake promjene.
// Koristi se samo u App.tsx, da postoji jedan izvor istine.
import { useState } from 'react'
import { izracunajZvjezdice } from '../igra/zvjezdice.ts'
import type { Pravila } from '../sadrzaj/shema.ts'
import { zabiljeziRezultat, type RezultatBiljezenja } from './logika.ts'
import { obrisiNapredak, spremiNapredak, ucitajNapredak } from './spremiste.ts'
import { prazanNapredak } from './tipovi.ts'

export function useNapredak(pravila: Pravila) {
  const [napredak, setNapredak] = useState(ucitajNapredak)

  /** Zabilježi završen kviz, spremi i vrati što se promijenilo (za ekran rezultata). */
  function zabiljezi(iso: string, tocnih: number, ukupno: number): RezultatBiljezenja {
    const zvjezdice = izracunajZvjezdice(tocnih, ukupno, pravila)
    const rezultat = zabiljeziRezultat(napredak, iso, tocnih, ukupno, zvjezdice, new Date())
    setNapredak(rezultat.napredak)
    spremiNapredak(rezultat.napredak)
    return rezultat
  }

  function obrisi() {
    obrisiNapredak()
    setNapredak(prazanNapredak())
  }

  return { napredak, zabiljezi, obrisi }
}
