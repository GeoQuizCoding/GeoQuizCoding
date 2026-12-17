// Kartica "Znate li da..." s jednom nasumičnom činjenicom o državi.
// Činjenica se bira jednom (inicijalizator useState) i ne mijenja se pri ponovnom renderu.
import { useState } from 'react'
import type { Tekst } from '../sadrzaj/shema.ts'
import { tekst } from '../sadrzaj/ucitaj.ts'
import { nasumicniElement } from '../igra/nasumicno.ts'
import { useJezik } from '../i18n/jezik.ts'

interface KarticaZnateLiDaProps {
  cinjenice: Tekst[]
}

export default function KarticaZnateLiDa({ cinjenice }: KarticaZnateLiDaProps) {
  const { t, jezik } = useJezik()
  const [cinjenica] = useState(() => nasumicniElement(cinjenice))
  if (!cinjenica) return null

  return (
    <aside className="znate-li-da">
      <h3 className="znate-li-da__naslov">
        <span aria-hidden="true">💡 </span>
        {t.rezultat.znateLiDa}
      </h3>
      <p className="znate-li-da__tekst">{tekst(cinjenica, jezik)}</p>
    </aside>
  )
}
