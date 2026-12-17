// App drži koji je ekran trenutno prikazan i napredak igrača (jedan izvor istine).
// Namjerno bez routera: navigacija je obično stanje (lakše pakiranje za mobitel, manje dijelova).
import { useCallback, useState } from 'react'
import EkranKarta from './ekrani/EkranKarta.tsx'
import EkranKviz from './ekrani/EkranKviz.tsx'
import EkranRezultat from './ekrani/EkranRezultat.tsx'
import type { KodKontinenta } from './karta/tipovi.ts'
import { dohvatiDrzavu, dohvatiPravila } from './sadrzaj/ucitaj.ts'
import { jeKontinentOtkljucan, noviOtkljucani } from './igra/otkljucavanje.ts'
import { useNapredak } from './napredak/useNapredak.ts'
import { ukupnoZvjezdica } from './napredak/logika.ts'
import { useJezik } from './i18n/jezik.ts'
import IzborJezika from './komponente/IzborJezika.tsx'
import ZastitaOdPada from './komponente/ZastitaOdPada.tsx'

type Ekran =
  | { vrsta: 'karta' }
  | { vrsta: 'kviz'; iso: string }
  | {
      vrsta: 'rezultat'
      iso: string
      tocnih: number
      ukupno: number
      noviRekord: boolean
      prijasnjeZvjezdice: number
      otkljucani: KodKontinenta[]
    }

const pravila = dohvatiPravila()

export default function App() {
  const { t } = useJezik()
  const [ekran, setEkran] = useState<Ekran>({ vrsta: 'karta' })
  const { napredak, zabiljezi, obrisi } = useNapredak(pravila)
  const ukupnoZvj = ukupnoZvjezdica(napredak)

  // Država na zaključanom kontinentu ne smije otvoriti kviz, bez obzira odakle dolazi zahtjev.
  const smijeIgrati = (iso: string) => {
    const drzava = dohvatiDrzavu(iso)
    return !drzava || jeKontinentOtkljucan(drzava.kontinent, pravila, ukupnoZvj)
  }

  const naKartu = useCallback(() => setEkran({ vrsta: 'karta' }), [])
  const otvoriKviz = (iso: string) => {
    if (smijeIgrati(iso)) setEkran({ vrsta: 'kviz', iso })
  }

  function zavrsiKviz(iso: string, tocnih: number, ukupno: number) {
    const prije = ukupnoZvj
    const r = zabiljezi(iso, tocnih, ukupno)
    setEkran({
      vrsta: 'rezultat',
      iso,
      tocnih,
      ukupno,
      noviRekord: r.noviRekord,
      prijasnjeZvjezdice: r.prijasnjeZvjezdice,
      otkljucani: noviOtkljucani(pravila, prije, ukupnoZvjezdica(r.napredak)),
    })
  }

  return (
    <div className="aplikacija">
      <header className="zaglavlje">
        <h1 className="zaglavlje__naslov">{t.aplikacija.naslov}</h1>
        {/* Jezik se mijenja samo na karti: kviz u tijeku ostaje na jeziku na kojem je počeo. */}
        {ekran.vrsta === 'karta' && <IzborJezika />}
      </header>

      <main className="sadrzaj">
        {/* Ako se ekran sruši pri crtanju, igrač vidi poruku i gumb natrag na kartu umjesto bijele stranice.
            key: svaki novi ekran kreće s čistom zaštitom. Na samoj karti nema "natrag na kartu", samo ponovno učitavanje. */}
        <ZastitaOdPada key={ekran.vrsta} onPovratak={ekran.vrsta === 'karta' ? undefined : naKartu}>
          {ekran.vrsta === 'karta' && (
            <EkranKarta napredak={napredak} onOdaberiDrzavu={otvoriKviz} onObrisiNapredak={obrisi} />
          )}

          {/* Dvostruka zaštita: kviz za zaključani kontinent se ne prikazuje ni kad bi stanje nekako bilo 'kviz'. */}
          {ekran.vrsta === 'kviz' && smijeIgrati(ekran.iso) && (
            <EkranKviz
              iso={ekran.iso}
              onZavrsi={(tocnih, ukupno) => zavrsiKviz(ekran.iso, tocnih, ukupno)}
              onOdustani={naKartu}
            />
          )}

          {ekran.vrsta === 'rezultat' && (
            <EkranRezultat
              iso={ekran.iso}
              tocnih={ekran.tocnih}
              ukupno={ekran.ukupno}
              noviRekord={ekran.noviRekord}
              prijasnjeZvjezdice={ekran.prijasnjeZvjezdice}
              otkljucani={ekran.otkljucani}
              onIgrajPonovno={() => otvoriKviz(ekran.iso)}
              onNatrag={naKartu}
            />
          )}
        </ZastitaOdPada>
      </main>
    </div>
  )
}
