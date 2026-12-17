// Otključavanje kontinenata. Brojevi su samo u content/rules.json (pravila.kontinenti).
import type { KodKontinenta } from '../karta/tipovi.ts'
import type { Pravila } from '../sadrzaj/shema.ts'

/** Otključan je ako je besplatan ILI je skupljeno dovoljno zvjezdica. Kontinent kojeg nema u pravilima (npr. AN) je zaključan. */
export function jeKontinentOtkljucan(kod: KodKontinenta | null, pravila: Pravila, ukupnoZvjezdica: number): boolean {
  const k = kod ? pravila.kontinenti.find((x) => x.kod === kod) : undefined
  if (!k) return false
  return k.besplatno || ukupnoZvjezdica >= k.potrebnoZvjezdica
}

/** Koliko još zvjezdica treba za kontinent (0 ako je otključan; null ako se kontinent ne igra). */
export function nedostajeZvjezdica(kod: KodKontinenta | null, pravila: Pravila, ukupnoZvjezdica: number): number | null {
  const k = kod ? pravila.kontinenti.find((x) => x.kod === kod) : undefined
  if (!k) return null
  if (jeKontinentOtkljucan(kod, pravila, ukupnoZvjezdica)) return 0
  return Math.max(0, k.potrebnoZvjezdica - ukupnoZvjezdica)
}

export interface Cilj {
  kodovi: KodKontinenta[] // kontinenti koji se otključavaju sljedeći (isti redoslijed, npr. NA i SA)
  nedostaje: number // koliko još zvjezdica treba
}

/** Sljedeći cilj: najniži redoslijed koji još nije otključan; null ako je sve otključano. */
export function sljedeciCilj(pravila: Pravila, ukupnoZvjezdica: number): Cilj | null {
  const zakljucani = pravila.kontinenti.filter((k) => !jeKontinentOtkljucan(k.kod, pravila, ukupnoZvjezdica))
  if (zakljucani.length === 0) return null
  const najmanjiRedoslijed = Math.min(...zakljucani.map((k) => k.redoslijed))
  const sljedeci = zakljucani.filter((k) => k.redoslijed === najmanjiRedoslijed)
  return {
    kodovi: sljedeci.map((k) => k.kod),
    nedostaje: Math.max(0, Math.min(...sljedeci.map((k) => k.potrebnoZvjezdica)) - ukupnoZvjezdica),
  }
}

/** Kontinenti koji su zaključani s `prije` zvjezdica, a otključani s `poslije` (redom iz pravila). */
export function noviOtkljucani(pravila: Pravila, prije: number, poslije: number): KodKontinenta[] {
  return pravila.kontinenti
    .filter((k) => !jeKontinentOtkljucan(k.kod, pravila, prije) && jeKontinentOtkljucan(k.kod, pravila, poslije))
    .map((k) => k.kod)
}
