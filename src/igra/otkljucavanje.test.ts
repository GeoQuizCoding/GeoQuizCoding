import { describe, expect, it } from 'vitest'
import { jeKontinentOtkljucan, nedostajeZvjezdica, noviOtkljucani, sljedeciCilj } from './otkljucavanje.ts'
import { PravilaShema, type Pravila } from '../sadrzaj/shema.ts'
import pravilaJson from '../../content/rules.json'

const zadana = PravilaShema.parse(pravilaJson)

/** Zadana pravila, ali Amerike traže `n` zvjezdica. */
function amerikeNa(n: number): Pravila {
  return {
    ...zadana,
    kontinenti: zadana.kontinenti.map((k) => (k.kod === 'NA' || k.kod === 'SA' ? { ...k, potrebnoZvjezdica: n } : k)),
  }
}

describe('jeKontinentOtkljucan', () => {
  it('Europa je otvorena s 0 zvjezdica', () => {
    expect(jeKontinentOtkljucan('EU', zadana, 0)).toBe(true)
  })

  it('Sjeverna Amerika: zaključana s 29, otvorena s 30', () => {
    expect(jeKontinentOtkljucan('NA', zadana, 29)).toBe(false)
    expect(jeKontinentOtkljucan('NA', zadana, 30)).toBe(true)
  })

  it('kontinent kojeg nema u pravilima (Antarktika) i null su uvijek zaključani', () => {
    expect(jeKontinentOtkljucan('AN', zadana, 1000)).toBe(false)
    expect(jeKontinentOtkljucan(null, zadana, 1000)).toBe(false)
  })

  it('drugi broj u pravilima: Amerike na 3 zvjezdice', () => {
    expect(jeKontinentOtkljucan('SA', amerikeNa(3), 2)).toBe(false)
    expect(jeKontinentOtkljucan('SA', amerikeNa(3), 3)).toBe(true)
  })
})

describe('nedostajeZvjezdica', () => {
  it('koliko još treba, 0 za otključane, null za kontinent izvan igre', () => {
    expect(nedostajeZvjezdica('AS', zadana, 12)).toBe(58)
    expect(nedostajeZvjezdica('EU', zadana, 0)).toBe(0)
    expect(nedostajeZvjezdica('AN', zadana, 0)).toBeNull()
  })
})

describe('sljedeciCilj', () => {
  it('s 12 zvjezdica: Sjeverna i Južna Amerika, još 18', () => {
    expect(sljedeciCilj(zadana, 12)).toEqual({ kodovi: ['NA', 'SA'], nedostaje: 18 })
  })

  it('s 30 zvjezdica: Azija, još 40', () => {
    expect(sljedeciCilj(zadana, 30)).toEqual({ kodovi: ['AS'], nedostaje: 40 })
  })

  it('sve otključano -> null', () => {
    expect(sljedeciCilj(zadana, 150)).toBeNull()
  })

  it('drugi brojevi u pravilima mijenjaju cilj', () => {
    expect(sljedeciCilj(amerikeNa(3), 1)).toEqual({ kodovi: ['NA', 'SA'], nedostaje: 2 })
  })
})

describe('noviOtkljucani', () => {
  it('prelazak s 27 na 30 otključava obje Amerike', () => {
    expect(noviOtkljucani(zadana, 27, 30)).toEqual(['NA', 'SA'])
  })

  it('bez prelaska praga nema ničega novog', () => {
    expect(noviOtkljucani(zadana, 3, 6)).toEqual([])
    expect(noviOtkljucani(zadana, 30, 33)).toEqual([])
  })
})
