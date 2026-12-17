// Karta svijeta: crta države, omogućuje povećavanje i pomicanje i javlja klik na državu.
// "Glupa" komponenta: boje i tekst za hover dobiva od roditelja, ne zna ništa o igri.
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from 'react'
import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { select } from 'd3-selection'
import { zoom, zoomIdentity, type ZoomBehavior } from 'd3-zoom'
import type { DrzavaNaKarti, DrzaveKarte } from './tipovi.ts'
import { useJezik } from '../i18n/jezik.ts'

interface KartaSvijetaProps {
  drzave: DrzaveKarte // već učitani podaci
  bojaDrzave: (d: DrzavaNaKarti) => string // boju određuje roditelj
  onKlikDrzave: (d: DrzavaNaKarti) => void // ne zove se za iso null
  naslovDrzave?: (d: DrzavaNaKarti) => string // tekst za hover, zadano d.naziv
}

// Unutarnji koordinatni sustav SVG-a. Stvarna veličina se prilagođava širini ekrana.
const SIRINA = 960
const VISINA = 480
const MIN_ZOOM = 1
const MAX_ZOOM = 12

const zadaniNaslov = (d: DrzavaNaKarti) => d.naziv

interface Tooltip {
  tekst: string
  x: number
  y: number
}

export default function KartaSvijeta({
  drzave,
  bojaDrzave,
  onKlikDrzave,
  naslovDrzave = zadaniNaslov,
}: KartaSvijetaProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const gRef = useRef<SVGGElement>(null)
  const okvirRef = useRef<HTMLDivElement>(null)
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const [tooltip, setTooltip] = useState<Tooltip | null>(null)
  const { t } = useJezik()

  // Putanje (atribut 'd') računamo jednom. Projekcija se namješta prema svim
  // državama osim Antarktike, da naseljeni svijet dobije što više mjesta.
  const putanje = useMemo(() => {
    const bezAntarktike = {
      ...drzave,
      features: drzave.features.filter((f) => f.properties.kontinent !== 'AN'),
    }
    const projekcija = geoNaturalEarth1().fitExtent(
      [
        [4, 4],
        [SIRINA - 4, VISINA - 4],
      ],
      bezAntarktike,
    )
    const put = geoPath(projekcija)
    return drzave.features.map((f) => put(f) ?? '')
  }, [drzave])

  // d3-zoom upravlja samo transformacijom <g>; React crta putanje.
  useEffect(() => {
    const svg = svgRef.current
    const g = gRef.current
    if (!svg || !g) return

    const ponasanje = zoom<SVGSVGElement, unknown>()
      .scaleExtent([MIN_ZOOM, MAX_ZOOM])
      .translateExtent([
        [0, 0],
        [SIRINA, VISINA],
      ])
      .extent([
        [0, 0],
        [SIRINA, VISINA],
      ])
      .clickDistance(4) // mali pomak miša i dalje je klik, veći je povlačenje
      .on('zoom', (dogadaj) => {
        g.setAttribute('transform', dogadaj.transform.toString())
      })
      .on('start', () => setTooltip(null))

    zoomRef.current = ponasanje
    const odabir = select(svg)
    odabir.call(ponasanje)
    return () => {
      odabir.on('.zoom', null)
    }
  }, [])

  const povecaj = (faktor: number) => {
    if (svgRef.current && zoomRef.current) {
      select(svgRef.current).call(zoomRef.current.scaleBy, faktor)
    }
  }

  const vratiPrikaz = () => {
    if (svgRef.current && zoomRef.current) {
      select(svgRef.current).call(zoomRef.current.transform, zoomIdentity)
    }
  }

  // Iz događaja na <g> nađi državu (svaka putanja ima data-indeks).
  const drzavaIzDogadaja = (cilj: EventTarget): DrzavaNaKarti | null => {
    const indeks = (cilj as Element).getAttribute?.('data-indeks')
    if (indeks === null || indeks === undefined) return null
    return drzave.features[Number(indeks)]?.properties ?? null
  }

  const naPomakPokazivaca = (e: ReactPointerEvent<SVGGElement>) => {
    const d = drzavaIzDogadaja(e.target)
    const okvir = okvirRef.current?.getBoundingClientRect()
    if (!d || !okvir || e.buttons !== 0) {
      setTooltip(null)
      return
    }
    const tekst = naslovDrzave(d)
    const x = e.clientX - okvir.left
    const y = e.clientY - okvir.top
    setTooltip((staro) => (staro && staro.tekst === tekst && staro.x === x && staro.y === y ? staro : { tekst, x, y }))
  }

  const naKlik = (e: ReactMouseEvent<SVGGElement>) => {
    const d = drzavaIzDogadaja(e.target)
    if (d && d.iso !== null) onKlikDrzave(d)
  }

  const naTipku = (e: KeyboardEvent<SVGGElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    const d = drzavaIzDogadaja(e.target)
    if (d && d.iso !== null) {
      e.preventDefault()
      onKlikDrzave(d)
    }
  }

  // Putanje kao JSX računamo samo kad se promijene podaci ili boje, ne pri hoveru.
  const elementiDrzava = useMemo(
    () =>
      drzave.features.map((f, i) => {
        const d = f.properties
        const klikabilna = d.iso !== null
        const naslov = naslovDrzave(d)
        return (
          <path
            key={`${d.iso ?? 'x'}-${i}`}
            data-indeks={i}
            d={putanje[i]}
            className={klikabilna ? 'karta__drzava karta__drzava--klikabilna' : 'karta__drzava'}
            style={{ '--boja-drzave': bojaDrzave(d) } as CSSProperties}
            tabIndex={klikabilna ? 0 : undefined}
            role={klikabilna ? 'button' : undefined}
            aria-label={klikabilna ? naslov : undefined}
          >
            <title>{naslov}</title>
          </path>
        )
      }),
    [drzave, putanje, bojaDrzave, naslovDrzave],
  )

  return (
    <div className="karta" ref={okvirRef}>
      <svg
        ref={svgRef}
        className="karta__svg"
        viewBox={`0 0 ${SIRINA} ${VISINA}`}
        role="img"
        aria-label={t.karta.opisKarte}
      >
        <rect className="karta__more" width={SIRINA} height={VISINA} />
        <g
          ref={gRef}
          onPointerMove={naPomakPokazivaca}
          onPointerLeave={() => setTooltip(null)}
          onClick={naKlik}
          onKeyDown={naTipku}
        >
          {elementiDrzava}
        </g>
      </svg>

      <div className="karta__kontrole">
        <button type="button" className="karta__gumb" onClick={() => povecaj(1.6)} aria-label={t.karta.povecaj}>
          +
        </button>
        <button type="button" className="karta__gumb" onClick={() => povecaj(1 / 1.6)} aria-label={t.karta.smanji}>
          −
        </button>
        <button type="button" className="karta__gumb" onClick={vratiPrikaz} aria-label={t.karta.cijeliSvijet}>
          ⟲
        </button>
      </div>

      {tooltip && (
        <div className="karta__tooltip" style={{ left: tooltip.x, top: tooltip.y }} aria-hidden="true">
          {tooltip.tekst}
        </div>
      )}
    </div>
  )
}
