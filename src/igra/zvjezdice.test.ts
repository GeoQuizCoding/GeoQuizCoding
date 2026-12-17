import { describe, expect, it } from 'vitest'
import { izracunajZvjezdice } from './zvjezdice.ts'
import { PravilaShema, type Pravila } from '../sadrzaj/shema.ts'
import pravilaJson from '../../content/rules.json'

const zadana = PravilaShema.parse(pravilaJson)

function sPragovima(p1: number, p2: number, p3: number): Pravila {
  return {
    ...zadana,
    zvjezdice: [
      { broj: 1, minPostotak: p1 },
      { broj: 2, minPostotak: p2 },
      { broj: 3, minPostotak: p3 },
    ],
  }
}

describe('izracunajZvjezdice', () => {
  const p = sPragovima(50, 70, 90)

  it.each([
    [10, 3],
    [9, 3],
    [8, 2],
    [7, 2],
    [6, 1],
    [5, 1],
    [4, 0],
    [0, 0],
  ])('pragovi 50/70/90: %i / 10 -> %i', (tocnih, ocekivano) => {
    expect(izracunajZvjezdice(tocnih, 10, p)).toBe(ocekivano)
  })

  it('ukupno 0 -> 0 zvjezdica', () => {
    expect(izracunajZvjezdice(0, 0, p)).toBe(0)
  })

  it('drugi pragovi (60/80/100) daju druge rezultate', () => {
    const drugi = sPragovima(60, 80, 100)
    expect(izracunajZvjezdice(10, 10, drugi)).toBe(3)
    expect(izracunajZvjezdice(9, 10, drugi)).toBe(2)
    expect(izracunajZvjezdice(7, 10, drugi)).toBe(1)
    expect(izracunajZvjezdice(5, 10, drugi)).toBe(0)
  })

  it('radi i s drugim brojem pitanja (npr. 7 od 7, 5 od 7)', () => {
    expect(izracunajZvjezdice(7, 7, p)).toBe(3)
    expect(izracunajZvjezdice(5, 7, p)).toBe(2) // 71,4 %
  })

  it('zadana pravila iz content/rules.json daju 9/10 -> 3', () => {
    expect(izracunajZvjezdice(9, 10, zadana)).toBe(3)
  })
})
