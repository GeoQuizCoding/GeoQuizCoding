// Drži odabrani jezik za cijelu aplikaciju (jedan izvor istine, kao useNapredak za napredak).
// Sve unutar <JezikProvider> čita jezik preko useJezik().
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { spremiJezik, ucitajJezik } from '../napredak/spremiste.ts'
import { dohvatiPravila } from '../sadrzaj/ucitaj.ts'
import type { Jezik } from '../sadrzaj/shema.ts'
import { JezikKontekst, pocetniJezik, TEKSTOVI } from './jezik.ts'

export default function JezikProvider({ children }: { children: ReactNode }) {
  const [jezik, setJezik] = useState<Jezik>(() => {
    const { podrzani, zadani } = dohvatiPravila().jezici
    return pocetniJezik(ucitajJezik(), navigator.languages ?? [navigator.language], podrzani, zadani)
  })

  // Oznaka jezika na stranici: čitač ekrana tada čita tekst ispravnim izgovorom.
  useEffect(() => {
    document.documentElement.lang = jezik
    document.title = TEKSTOVI[jezik].aplikacija.naslov
  }, [jezik])

  const vrijednost = useMemo(
    () => ({
      jezik,
      t: TEKSTOVI[jezik],
      postaviJezik: (novi: Jezik) => {
        setJezik(novi)
        spremiJezik(novi)
      },
    }),
    [jezik],
  )

  return <JezikKontekst.Provider value={vrijednost}>{children}</JezikKontekst.Provider>
}
