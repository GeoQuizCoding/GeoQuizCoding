// Ekran rezultata: broj točnih, 0-3 zvjezdice (prema pravilima iz content/rules.json),
// poruka prema broju zvjezdica, "Novi rekord!", otključani kontinenti i kartica "Znate li da...".
import { dohvatiDrzavu, dohvatiPravila, nazivDrzave } from '../sadrzaj/ucitaj.ts'
import { izracunajZvjezdice } from '../igra/zvjezdice.ts'
import type { KodKontinenta } from '../karta/tipovi.ts'
import Zvjezdice from '../komponente/Zvjezdice.tsx'
import KarticaZnateLiDa from '../komponente/KarticaZnateLiDa.tsx'
import { tekstovi } from '../i18n/hr.ts'

interface EkranRezultatProps {
  iso: string
  tocnih: number
  ukupno: number
  noviRekord: boolean // bolji rezultat nego prije (samo ako je država već igrana)
  prijasnjeZvjezdice: number // najbolje zvjezdice prije ove igre
  otkljucani: KodKontinenta[] // kontinenti koje je ova igra otključala
  onIgrajPonovno: () => void
  onNatrag: () => void
}

export default function EkranRezultat({
  iso,
  tocnih,
  ukupno,
  noviRekord,
  prijasnjeZvjezdice,
  otkljucani,
  onIgrajPonovno,
  onNatrag,
}: EkranRezultatProps) {
  const pravila = dohvatiPravila()
  const zvjezdice = izracunajZvjezdice(tocnih, ukupno, pravila)
  const najvise = Math.max(...pravila.zvjezdice.map((z) => z.broj))
  const drzava = dohvatiDrzavu(iso)

  return (
    <section className="ekran rezultat">
      <h2 className="ekran__naslov">{tekstovi.rezultat.naslov(nazivDrzave(iso) ?? iso)}</h2>
      {noviRekord && <p className="rezultat__rekord">{tekstovi.rezultat.noviRekord}</p>}
      <p className="rezultat__broj">{tekstovi.rezultat.tocnih(tocnih, ukupno)}</p>
      <Zvjezdice broj={zvjezdice} od={najvise} />
      <p className="rezultat__poruka">{tekstovi.rezultat.poruke[zvjezdice]}</p>
      {prijasnjeZvjezdice > zvjezdice && (
        <p className="rezultat__zadrzano">{tekstovi.rezultat.zadrzano(prijasnjeZvjezdice)}</p>
      )}
      {otkljucani.length > 0 && (
        <p className="rezultat__otkljucano" role="status">
          {tekstovi.rezultat.otkljucano(otkljucani)}
        </p>
      )}

      {drzava && <KarticaZnateLiDa cinjenice={drzava.znateLiDa} />}

      <div className="gumbi">
        <button type="button" className="gumb" onClick={onIgrajPonovno}>
          {tekstovi.rezultat.igrajPonovno}
        </button>
        <button type="button" className="gumb gumb--sporedni" onClick={onNatrag}>
          {tekstovi.rezultat.natrag}
        </button>
      </div>
    </section>
  )
}
