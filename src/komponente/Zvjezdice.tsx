// Tri zvjezdice: upaljene (★ zlatne) i ugašene (☆ sive). Upaljene se pale redom
// s kratkom animacijom (CSS); uz prefers-reduced-motion animacije nema.
import { tekstovi } from '../i18n/hr.ts'

interface ZvjezdiceProps {
  broj: number // koliko je upaljeno
  od?: number // koliko ih je ukupno (zadano 3)
}

export default function Zvjezdice({ broj, od = 3 }: ZvjezdiceProps) {
  return (
    <div className="zvjezdice" role="img" aria-label={tekstovi.rezultat.zvjezdice(broj, od)}>
      {Array.from({ length: od }, (_, i) => {
        const upaljena = i < broj
        return (
          <span
            key={i}
            className={`zvjezdica ${upaljena ? 'zvjezdica--upaljena' : ''}`}
            style={{ animationDelay: `${0.2 + i * 0.35}s` }}
            aria-hidden="true"
          >
            ★
          </span>
        )
      })}
    </div>
  )
}
