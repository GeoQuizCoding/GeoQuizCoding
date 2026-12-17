// Tri zvjezdice: upaljene (★ zlatne) i ugašene (☆ sive). Upaljene se pale redom
// s kratkom animacijom (CSS); uz prefers-reduced-motion animacije nema.
import { useJezik } from '../i18n/jezik.ts'

interface ZvjezdiceProps {
  broj: number // koliko je upaljeno
  od?: number // koliko ih je ukupno (zadano 3)
}

export default function Zvjezdice({ broj, od = 3 }: ZvjezdiceProps) {
  const { t } = useJezik()
  return (
    <div className="zvjezdice" role="img" aria-label={t.rezultat.zvjezdice(broj, od)}>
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
