// Izbornik jezika u zaglavlju. Nudi samo jezike koje content/rules.json navodi kao podržane.
import { NAZIVI_JEZIKA, jeJezik, useJezik } from '../i18n/jezik.ts'
import { dohvatiPravila } from '../sadrzaj/ucitaj.ts'

export default function IzborJezika() {
  const { jezik, t, postaviJezik } = useJezik()
  const podrzani = dohvatiPravila().jezici.podrzani
  if (podrzani.length < 2) return null

  return (
    <label className="izbor-jezika">
      <span className="izbor-jezika__oznaka">{t.karta.jezik}</span>
      <select
        className="izbor-jezika__izbornik"
        value={jezik}
        onChange={(e) => {
          if (jeJezik(e.target.value)) postaviJezik(e.target.value)
        }}
      >
        {podrzani.map((j) => (
          <option key={j} value={j} lang={j}>
            {NAZIVI_JEZIKA[j]}
          </option>
        ))}
      </select>
    </label>
  )
}
