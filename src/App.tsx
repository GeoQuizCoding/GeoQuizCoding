// App drži koji je ekran trenutno prikazan i napredak igrača (jedan izvor istine).
// Namjerno bez routera: navigacija je obično stanje, a adresa (#/kviz/HR) je samo njegov odraz,
// da tipka natrag vraća na kartu i da se kviz države može podijeliti poveznicom (vidi src/adresa/).
import { useCallback, useEffect, useState } from 'react'
import { napisiAdresu, procitajAdresu, type Mjesto } from './adresa/adresa.ts'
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

// Oznaka u history.state: ovaj ulaz u povijest dodala je igra s karte, pa "natrag" smije ići history.back().
interface StanjePovijesti {
  odKarte?: boolean
}
const odKarte = () => (window.history.state as StanjePovijesti | null)?.odKarte === true

function zamijeniAdresu(mjesto: Mjesto) {
  window.history.replaceState(window.history.state, '', napisiAdresu(mjesto))
}

export default function App() {
  const { t } = useJezik()
  const { napredak, zabiljezi, obrisi } = useNapredak(pravila)
  const ukupnoZvj = ukupnoZvjezdica(napredak)

  // Država na zaključanom kontinentu ne smije otvoriti kviz, bez obzira odakle dolazi zahtjev
  // (klik na kartu, poveznica ili ručno upisana adresa).
  const smijeIgrati = useCallback(
    (iso: string) => {
      const drzava = dohvatiDrzavu(iso)
      return !drzava || jeKontinentOtkljucan(drzava.kontinent, pravila, ukupnoZvj)
    },
    [ukupnoZvj],
  )

  // Ekran koji adresa traži. Rezultat se ne može vratiti iz adrese (nema podataka), pa je to karta.
  const ekranIzAdrese = useCallback(
    (hash: string): Ekran => {
      const mjesto = procitajAdresu(hash)
      return mjesto.vrsta === 'kviz' && smijeIgrati(mjesto.iso) ? mjesto : { vrsta: 'karta' }
    },
    [smijeIgrati],
  )

  // Pri pokretanju (poveznica ili osvježavanje) ekran se čita iz adrese. Kviz kreće ispočetka.
  const [ekran, setEkran] = useState<Ekran>(() => ekranIzAdrese(window.location.hash))

  // Adresa uvijek prati ekran: pokvarena, zaključana ili zastarjela adresa tiho se ispravi
  // (npr. #/kviz/BR dok su Amerike zaključane postaje karta, #/kviz/hr postaje #/kviz/HR).
  useEffect(() => {
    if (ekran.vrsta === 'rezultat') return
    const hash = window.location.hash
    const praznaKarta = ekran.vrsta === 'karta' && (hash === '' || hash === '#')
    if (!praznaKarta && hash !== napisiAdresu(ekran)) zamijeniAdresu(ekran)
  }, [ekran])

  // Tipka natrag/naprijed u pregledniku i ručno promijenjena adresa. Natrag usred kviza vraća na
  // kartu bez potvrde, a nedovršeni pokušaj se ne bilježi.
  useEffect(() => {
    const promjena = () => setEkran(ekranIzAdrese(window.location.hash))
    window.addEventListener('popstate', promjena)
    window.addEventListener('hashchange', promjena)
    return () => {
      window.removeEventListener('popstate', promjena)
      window.removeEventListener('hashchange', promjena)
    }
  }, [ekranIzAdrese])

  // Gumbi "natrag na kartu": ako je igrač došao s karte, to je isto što i tipka natrag (povijest
  // ostaje čista). Ako je stigao poveznicom, nema kamo natrag, pa se adresa samo zamijeni kartom.
  const naKartu = useCallback(() => {
    if (odKarte()) {
      window.history.back()
    } else {
      zamijeniAdresu({ vrsta: 'karta' })
      setEkran({ vrsta: 'karta' })
    }
  }, [])

  // Klik na kartu dodaje novi ulaz u povijest; "Igraj ponovno" zamjenjuje rezultat kvizom.
  const otvoriKviz = (iso: string, nacin: 'novo' | 'zamijeni') => {
    if (!smijeIgrati(iso)) return
    const mjesto: Mjesto = { vrsta: 'kviz', iso }
    if (nacin === 'novo') {
      const stanje: StanjePovijesti = { odKarte: true }
      window.history.pushState(stanje, '', napisiAdresu(mjesto))
    } else {
      zamijeniAdresu(mjesto)
    }
    setEkran(mjesto)
  }

  function zavrsiKviz(iso: string, tocnih: number, ukupno: number) {
    const prije = ukupnoZvj
    const r = zabiljezi(iso, tocnih, ukupno)
    zamijeniAdresu({ vrsta: 'rezultat', iso })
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
            <EkranKarta napredak={napredak} onOdaberiDrzavu={(iso) => otvoriKviz(iso, 'novo')} onObrisiNapredak={obrisi} />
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
              onIgrajPonovno={() => otvoriKviz(ekran.iso, 'zamijeni')}
              onNatrag={naKartu}
            />
          )}
        </ZastitaOdPada>
      </main>
    </div>
  )
}
