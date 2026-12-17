// Ekran karte, sada ploča igre (korak 5): gore ukupno zvjezdica i sljedeći cilj,
// države obojene prema napretku, zaključani kontinenti sivi i ne otvaraju kviz.
// Karta (src/karta/) i dalje samo crta i javlja klik: boje i tekstove računamo ovdje.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import KartaSvijeta from '../karta/KartaSvijeta.tsx'
import { ucitajKartu } from '../karta/ucitajKartu.ts'
import { bojaKontinenta, KONTINENTI_U_LEGENDI } from '../karta/bojeKontinenata.ts'
import type { DrzavaNaKarti, DrzaveKarte } from '../karta/tipovi.ts'
import { dohvatiPravila, imaSadrzaj, nazivDrzave } from '../sadrzaj/ucitaj.ts'
import { jeKontinentOtkljucan, nedostajeZvjezdica, sljedeciCilj } from '../igra/otkljucavanje.ts'
import { ukupnoZvjezdica, zvjezdiceDrzave } from '../napredak/logika.ts'
import type { Napredak } from '../napredak/tipovi.ts'
import { BOJA_ZAKLJUCANO, BOJE_OSVOJENO, bojaIgre, bojaUskoro } from './bojeIgre.ts'
import Potvrda from '../komponente/Potvrda.tsx'
import { tekstovi } from '../i18n/hr.ts'

interface EkranKartaProps {
  napredak: Napredak
  onOdaberiDrzavu: (iso: string) => void
  onObrisiNapredak: () => void
}

type StanjeKarte =
  | { vrsta: 'ucitavanje' }
  | { vrsta: 'greska' }
  | { vrsta: 'spremno'; drzave: DrzaveKarte }

const TRAJANJE_PORUKE_MS = 3500
const pravila = dohvatiPravila()
const najviseZvjezdica = Math.max(...pravila.zvjezdice.map((z) => z.broj))

// Ime na hrvatskom (iz sadržaja ili preglednika); ako ga nema, englesko ime s karte.
const hrvatskiNaziv = (d: DrzavaNaKarti) => (d.iso && nazivDrzave(d.iso)) || d.naziv

export default function EkranKarta({ napredak, onOdaberiDrzavu, onObrisiNapredak }: EkranKartaProps) {
  const [stanje, setStanje] = useState<StanjeKarte>({ vrsta: 'ucitavanje' })
  const [pokusaj, setPokusaj] = useState(0)
  const [poruka, setPoruka] = useState<string | null>(null)
  const [postavkeOtvorene, setPostavkeOtvorene] = useState(false)
  const [pitaBrisanje, setPitaBrisanje] = useState(false)
  const timerPoruke = useRef<number | undefined>(undefined)

  const ukupno = useMemo(() => ukupnoZvjezdica(napredak), [napredak])
  const cilj = sljedeciCilj(pravila, ukupno)

  useEffect(() => {
    let aktivno = true
    ucitajKartu()
      .then((drzave) => aktivno && setStanje({ vrsta: 'spremno', drzave }))
      .catch((greska: unknown) => {
        console.error('Učitavanje karte nije uspjelo:', greska)
        if (aktivno) setStanje({ vrsta: 'greska' })
      })
    return () => {
      aktivno = false
    }
  }, [pokusaj])

  useEffect(() => () => window.clearTimeout(timerPoruke.current), [])

  // Kratka poruka unutar aplikacije (umjesto alert), sama nestane.
  const pokaziPoruku = useCallback((tekst: string) => {
    setPoruka(tekst)
    window.clearTimeout(timerPoruke.current)
    timerPoruke.current = window.setTimeout(() => setPoruka(null), TRAJANJE_PORUKE_MS)
  }, [])

  // Boja i hover tekst ovise o napretku; računaju se ponovno samo kad se promijeni napredak.
  const bojaDrzave = useCallback(
    (d: DrzavaNaKarti) =>
      bojaIgre(d.kontinent, {
        otkljucan: jeKontinentOtkljucan(d.kontinent, pravila, ukupno),
        zvjezdice: d.iso ? zvjezdiceDrzave(napredak, d.iso) : 0,
        imaSadrzaj: d.iso !== null && imaSadrzaj(d.iso),
      }),
    [napredak, ukupno],
  )

  const naslovDrzave = useCallback(
    (d: DrzavaNaKarti) => {
      const naziv = hrvatskiNaziv(d)
      if (!jeKontinentOtkljucan(d.kontinent, pravila, ukupno)) return tekstovi.karta.naslovZakljucano(naziv)
      if (!d.iso || !imaSadrzaj(d.iso)) return tekstovi.karta.naslovUskoro(naziv)
      return tekstovi.karta.naslovSaZvjezdicama(naziv, zvjezdiceDrzave(napredak, d.iso), najviseZvjezdica)
    },
    [napredak, ukupno],
  )

  const naKlikDrzave = useCallback(
    (d: DrzavaNaKarti) => {
      if (!d.iso) return
      const nedostaje = nedostajeZvjezdica(d.kontinent, pravila, ukupno)
      if (nedostaje === null || d.kontinent === null) return pokaziPoruku(tekstovi.karta.izvanIgre)
      if (nedostaje > 0) return pokaziPoruku(tekstovi.karta.zakljucano(nedostaje, d.kontinent))
      if (!imaSadrzaj(d.iso)) return pokaziPoruku(tekstovi.karta.uskoro(hrvatskiNaziv(d)))
      onOdaberiDrzavu(d.iso)
    },
    [onOdaberiDrzavu, pokaziPoruku, ukupno],
  )

  // Legenda: kontinenti (siva + lokot ako su zaključani) i značenje boja igre.
  const legenda = KONTINENTI_U_LEGENDI.map((kod) => ({ kod, otkljucan: jeKontinentOtkljucan(kod, pravila, ukupno) }))

  return (
    <section className="ekran ekran--karta">
      <div className="traka-napretka">
        <span className="traka-napretka__ukupno" aria-label={tekstovi.karta.ukupnoZvjezdica(ukupno)}>
          <span aria-hidden="true">★ {ukupno}</span>
        </span>
        <span className="traka-napretka__cilj">
          {cilj ? tekstovi.karta.cilj(cilj.nedostaje, cilj.kodovi) : tekstovi.karta.sveOtkljucano}
        </span>
        <button
          type="button"
          className="karta__gumb traka-napretka__postavke"
          aria-label={tekstovi.karta.postavke}
          aria-expanded={postavkeOtvorene}
          onClick={() => setPostavkeOtvorene((o) => !o)}
        >
          ⚙
        </button>
      </div>

      {postavkeOtvorene && (
        <div className="postavke">
          <button
            type="button"
            className="gumb gumb--opasno gumb--malen"
            onClick={() => setPitaBrisanje(true)}
          >
            {tekstovi.karta.obrisiNapredak}
          </button>
          <button type="button" className="gumb gumb--sporedni gumb--malen" onClick={() => setPostavkeOtvorene(false)}>
            {tekstovi.karta.zatvori}
          </button>
        </div>
      )}

      <h2 className="ekran__naslov">{tekstovi.karta.naslov}</h2>
      <p className="ekran__opis">{tekstovi.karta.opis}</p>

      {stanje.vrsta === 'ucitavanje' && (
        <div className="karta-poruka" role="status">
          {tekstovi.karta.ucitavam}
        </div>
      )}

      {stanje.vrsta === 'greska' && (
        <div className="karta-poruka" role="alert">
          <p>{tekstovi.karta.greska}</p>
          <button
            type="button"
            className="gumb"
            onClick={() => {
              setStanje({ vrsta: 'ucitavanje' })
              setPokusaj((n) => n + 1)
            }}
          >
            {tekstovi.karta.pokusajPonovno}
          </button>
        </div>
      )}

      {stanje.vrsta === 'spremno' && (
        <>
          <div className="karta-omot">
            <KartaSvijeta
              drzave={stanje.drzave}
              bojaDrzave={bojaDrzave}
              onKlikDrzave={naKlikDrzave}
              naslovDrzave={naslovDrzave}
            />
            {/* Poruka se pojavljuje na dnu karte; aria-live je pročita čitaču ekrana. */}
            <div className="obavijest-mjesto" aria-live="polite">
              {poruka && <p className="obavijest">{poruka}</p>}
            </div>
          </div>
          <p className="karta-uputa">{tekstovi.karta.uputa}</p>
          <ul className="legenda" aria-label={tekstovi.karta.legenda}>
            {legenda.map(({ kod, otkljucan }) => (
              <li key={kod} className={`legenda__stavka ${otkljucan ? '' : 'legenda__stavka--zakljucano'}`}>
                <span
                  className="legenda__boja"
                  style={{ background: otkljucan ? bojaKontinenta(kod) : BOJA_ZAKLJUCANO }}
                  aria-hidden="true"
                />
                {tekstovi.kontinenti[kod]}
                {!otkljucan && <span aria-label={tekstovi.karta.legendaZakljucano}> 🔒</span>}
              </li>
            ))}
          </ul>
          <ul className="legenda legenda--igra">
            <li className="legenda__stavka">
              <span className="legenda__boja" style={{ background: BOJE_OSVOJENO[3] }} aria-hidden="true" />
              {tekstovi.karta.legendaOsvojeno}
            </li>
            <li className="legenda__stavka">
              <span className="legenda__boja" style={{ background: bojaUskoro('EU') }} aria-hidden="true" />
              {tekstovi.karta.legendaUskoro}
            </li>
          </ul>
        </>
      )}

      {pitaBrisanje && (
        <Potvrda
          naslov={tekstovi.karta.obrisiNaslov}
          opis={tekstovi.karta.obrisiOpis}
          tekstDa={tekstovi.karta.obrisiDa}
          tekstNe={tekstovi.karta.obrisiNe}
          onDa={() => {
            onObrisiNapredak()
            setPitaBrisanje(false)
            setPostavkeOtvorene(false)
            pokaziPoruku(tekstovi.karta.obrisano)
          }}
          onNe={() => setPitaBrisanje(false)}
        />
      )}
    </section>
  )
}
