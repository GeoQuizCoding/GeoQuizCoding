// Zaštita od pada (u Reactu "error boundary"): ako dio ekrana unutar nje baci grešku
// dok se crta, umjesto prazne bijele stranice prikaže se poruka s izlazom.
// Hvata samo greške pri crtanju; greške u klikovima i učitavanju hvataju se zasebno
// (vidi src/greske/prijavi.ts).
// Mora biti klasa: React zasad nema funkcijski oblik za ovo.
import { Component, type ContextType, type ErrorInfo, type ReactNode } from 'react'
import { prijaviGresku } from '../greske/prijavi.ts'
import { JezikKontekst } from '../i18n/jezik.ts'

interface ZastitaOdPadaProps {
  children: ReactNode
  /** Ako je zadano, nudi gumb "Natrag na kartu" (inače samo ponovno učitavanje stranice). */
  onPovratak?: () => void
}

interface ZastitaOdPadaStanje {
  palo: boolean
}

export default class ZastitaOdPada extends Component<ZastitaOdPadaProps, ZastitaOdPadaStanje> {
  // Klasa ne može zvati useJezik(), pa jezik čita ovako (isti podatak, stariji način).
  static contextType = JezikKontekst
  declare context: ContextType<typeof JezikKontekst>

  state: ZastitaOdPadaStanje = { palo: false }

  static getDerivedStateFromError(): ZastitaOdPadaStanje {
    return { palo: true }
  }

  componentDidCatch(greska: Error, info: ErrorInfo): void {
    prijaviGresku('prikaz', greska, `Ekran se srušio pri crtanju. Gdje:${info.componentStack ?? ' nepoznato'}`)
  }

  private povratak = () => {
    this.setState({ palo: false })
    this.props.onPovratak?.()
  }

  render() {
    if (!this.state.palo) return this.props.children
    const { t } = this.context

    return (
      <section className="ekran" role="alert">
        <h2 className="ekran__naslov">{t.greska.naslov}</h2>
        <p className="ekran__opis">{t.greska.opis}</p>
        <div className="gumbi">
          {this.props.onPovratak && (
            <button type="button" className="gumb" onClick={this.povratak} autoFocus>
              {t.greska.natragNaKartu}
            </button>
          )}
          <button
            type="button"
            className={this.props.onPovratak ? 'gumb gumb--sporedni' : 'gumb'}
            onClick={() => window.location.reload()}
          >
            {t.greska.ucitajPonovno}
          </button>
        </div>
      </section>
    )
  }
}
