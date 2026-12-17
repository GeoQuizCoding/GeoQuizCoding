// Ekran kviza: pitanje po pitanje, odmah pokazuje je li odgovor točan i koji je točan.
// Logika (miješanje, brojanje) je u src/igra/, ovdje je samo prikaz.
// Država bez sadržaja dobiva "Uskoro" i gumb natrag.
import { useState } from 'react'
import { dohvatiDrzavu, dohvatiPravila, nazivDrzave, tekst } from '../sadrzaj/ucitaj.ts'
import type { Drzava } from '../sadrzaj/shema.ts'
import { useKviz } from '../igra/useKviz.ts'
import Potvrda from '../komponente/Potvrda.tsx'
import { useJezik } from '../i18n/jezik.ts'

interface EkranKvizProps {
  iso: string
  onZavrsi: (tocnih: number, ukupno: number) => void
  onOdustani: () => void
}

export default function EkranKviz({ iso, onZavrsi, onOdustani }: EkranKvizProps) {
  const { t, jezik } = useJezik()
  const drzava = dohvatiDrzavu(iso)

  if (!drzava || drzava.pitanja.length === 0) {
    return (
      <section className="ekran">
        <h2 className="ekran__naslov">{t.kviz.uskoro}</h2>
        <p className="ekran__opis">{t.kviz.uskoroOpis(nazivDrzave(iso, jezik) ?? iso)}</p>
        <div className="gumbi">
          <button type="button" className="gumb" onClick={onOdustani}>
            {t.kviz.natrag}
          </button>
        </div>
      </section>
    )
  }

  return <Kviz drzava={drzava} onZavrsi={onZavrsi} onOdustani={onOdustani} />
}

interface KvizProps {
  drzava: Drzava
  onZavrsi: (tocnih: number, ukupno: number) => void
  onOdustani: () => void
}

// Zaseban dio da se hook useKviz zove samo kad država ima pitanja.
function Kviz({ drzava, onZavrsi, onOdustani }: KvizProps) {
  const { t, jezik } = useJezik()
  const pravila = dohvatiPravila()
  // Pitanja se pripreme jednom, na jeziku koji je igrač odabrao (izbornik jezika je samo na karti).
  const kviz = useKviz(drzava, pravila, jezik)
  const [pitaOdustajanje, setPitaOdustajanje] = useState(false)
  const { pitanje, odabraniOdgovor, odgovoreno } = kviz
  const pogodio = odabraniOdgovor === pitanje.tocan

  // Napredak: odgovorena pitanja (trenutno se broji tek kad je odgovoreno).
  const gotovih = kviz.indeks + (odgovoreno ? 1 : 0)

  function klasaOdgovora(i: number): string {
    if (!odgovoreno) return 'odgovor'
    if (i === pitanje.tocan) return 'odgovor odgovor--tocan'
    if (i === odabraniOdgovor) return 'odgovor odgovor--krivi'
    return 'odgovor odgovor--ugasen'
  }

  return (
    <section className="ekran kviz">
      <div className="kviz__vrh">
        <span className="kviz__drzava">{tekst(drzava.naziv, jezik)}</span>
        <span className="kviz__broj">{t.kviz.brojPitanja(kviz.indeks + 1, kviz.ukupno)}</span>
      </div>
      <progress
        className="kviz__traka"
        value={gotovih}
        max={kviz.ukupno}
        aria-label={t.kviz.napredak}
      />

      <p className="kviz__kategorija">{t.kategorije[pitanje.kategorija]}</p>
      <h2 className="kviz__pitanje">{pitanje.tekst}</h2>

      <div className={`odgovori ${pitanje.tip === 'tocno-netocno' ? 'odgovori--dva' : ''}`}>
        {pitanje.odgovori.map((o, i) => (
          <button
            key={`${pitanje.id}-${i}`}
            type="button"
            className={klasaOdgovora(i)}
            disabled={odgovoreno}
            onClick={() => kviz.odgovori(i)}
          >
            <span className="odgovor__tekst">{o}</span>
            {odgovoreno && i === pitanje.tocan && (
              <span className="odgovor__ikona" aria-label={t.kviz.tocanOznaka}>
                ✓
              </span>
            )}
            {odgovoreno && i === odabraniOdgovor && !pogodio && (
              <span className="odgovor__ikona" aria-label={t.kviz.kriviOznaka}>
                ✗
              </span>
            )}
          </button>
        ))}
      </div>

      {/* aria-live: čitač ekrana pročita poruku čim se pojavi */}
      <p className={`kviz__poruka ${odgovoreno ? (pogodio ? 'kviz__poruka--tocno' : 'kviz__poruka--netocno') : ''}`} aria-live="polite">
        {odgovoreno && (pogodio ? t.kviz.tocno : t.kviz.netocno(pitanje.odgovori[pitanje.tocan]))}
      </p>

      <div className="gumbi">
        {odgovoreno && (
          <button
            type="button"
            className="gumb"
            autoFocus
            onClick={() => (kviz.zadnje ? onZavrsi(kviz.brojTocnih, kviz.ukupno) : kviz.dalje())}
          >
            {kviz.zadnje ? t.kviz.pogledajRezultat : t.kviz.dalje}
          </button>
        )}
        <button type="button" className="gumb gumb--sporedni" onClick={() => setPitaOdustajanje(true)}>
          {t.kviz.odustani}
        </button>
      </div>

      {pitaOdustajanje && (
        <Potvrda
          naslov={t.kviz.potvrdaNaslov}
          opis={t.kviz.potvrdaOpis}
          tekstDa={t.kviz.potvrdaDa}
          tekstNe={t.kviz.potvrdaNe}
          onDa={onOdustani}
          onNe={() => setPitaOdustajanje(false)}
        />
      )}
    </section>
  )
}
