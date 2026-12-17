// Mali modal za potvrdu unutar aplikacije (umjesto window.confirm, koji na mobitelu izgleda strano).
// Koristi <dialog> s showModal(): fokus ostaje u modalu, Esc zatvara (= "Ne").
import { useEffect, useRef } from 'react'

interface PotvrdaProps {
  naslov: string
  opis?: string
  tekstDa: string
  tekstNe: string
  onDa: () => void
  onNe: () => void
}

export default function Potvrda({ naslov, opis, tekstDa, tekstNe, onDa, onNe }: PotvrdaProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dijalog = ref.current
    if (dijalog && !dijalog.open) dijalog.showModal()
    return () => dijalog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="potvrda"
      aria-labelledby="potvrda-naslov"
      onCancel={(e) => {
        e.preventDefault()
        onNe()
      }}
    >
      <h3 id="potvrda-naslov" className="potvrda__naslov">
        {naslov}
      </h3>
      {opis && <p className="potvrda__opis">{opis}</p>}
      <div className="gumbi">
        <button type="button" className="gumb gumb--opasno" onClick={onDa}>
          {tekstDa}
        </button>
        <button type="button" className="gumb gumb--sporedni" onClick={onNe} autoFocus>
          {tekstNe}
        </button>
      </div>
    </dialog>
  )
}
