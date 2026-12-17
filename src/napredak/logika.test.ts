import { describe, expect, it } from 'vitest'
import { ukupnoZvjezdica, zabiljeziRezultat } from './logika.ts'
import { prazanNapredak, type Napredak } from './tipovi.ts'

const DAN1 = new Date('2026-12-01T10:00:00Z')
const DAN2 = new Date('2026-12-02T10:00:00Z')

describe('zabiljeziRezultat', () => {
  it('prva igra: zapiše državu, nije "novi rekord"', () => {
    const r = zabiljeziRezultat(prazanNapredak(), 'HR', 9, 10, 3, DAN1)
    expect(r.napredak.drzave.HR).toEqual({
      zvjezdice: 3,
      najboljiRezultat: 9,
      ukupnoPitanja: 10,
      brojIgranja: 1,
      zadnjeIgrano: DAN1.toISOString(),
    })
    expect(r.noviRekord).toBe(false)
    expect(r.prijasnjeZvjezdice).toBe(0)
  })

  it('bolji rezultat podiže zvjezdice i javlja novi rekord', () => {
    const prvi = zabiljeziRezultat(prazanNapredak(), 'HR', 5, 10, 1, DAN1).napredak
    const r = zabiljeziRezultat(prvi, 'HR', 8, 10, 2, DAN2)
    expect(r.napredak.drzave.HR.zvjezdice).toBe(2)
    expect(r.napredak.drzave.HR.najboljiRezultat).toBe(8)
    expect(r.noviRekord).toBe(true)
    expect(r.prijasnjeZvjezdice).toBe(1)
  })

  it('lošiji rezultat ne spušta zvjezdice ni najbolji rezultat, ali broji igru', () => {
    const prvi = zabiljeziRezultat(prazanNapredak(), 'HR', 9, 10, 3, DAN1).napredak
    const r = zabiljeziRezultat(prvi, 'HR', 5, 10, 1, DAN2)
    expect(r.napredak.drzave.HR).toEqual({
      zvjezdice: 3,
      najboljiRezultat: 9,
      ukupnoPitanja: 10,
      brojIgranja: 2,
      zadnjeIgrano: DAN2.toISOString(),
    })
    expect(r.noviRekord).toBe(false)
  })

  it('isti rezultat nije novi rekord', () => {
    const prvi = zabiljeziRezultat(prazanNapredak(), 'HR', 7, 10, 2, DAN1).napredak
    expect(zabiljeziRezultat(prvi, 'HR', 7, 10, 2, DAN2).noviRekord).toBe(false)
  })

  it('0 zvjezdica: država je igrana, ali nije osvojena', () => {
    const r = zabiljeziRezultat(prazanNapredak(), 'HR', 3, 10, 0, DAN1)
    expect(r.napredak.drzave.HR.zvjezdice).toBe(0)
    expect(r.napredak.drzave.HR.brojIgranja).toBe(1)
  })

  it('ne mijenja ulazni objekt', () => {
    const ulaz: Napredak = zabiljeziRezultat(prazanNapredak(), 'HR', 5, 10, 1, DAN1).napredak
    const prije = JSON.stringify(ulaz)
    zabiljeziRezultat(ulaz, 'HR', 10, 10, 3, DAN2)
    zabiljeziRezultat(ulaz, 'IT', 10, 10, 3, DAN2)
    expect(JSON.stringify(ulaz)).toBe(prije)
  })
})

describe('ukupnoZvjezdica', () => {
  it('zbraja zvjezdice svih država', () => {
    let n = prazanNapredak()
    expect(ukupnoZvjezdica(n)).toBe(0)
    n = zabiljeziRezultat(n, 'HR', 9, 10, 3, DAN1).napredak
    n = zabiljeziRezultat(n, 'IT', 6, 10, 1, DAN1).napredak
    n = zabiljeziRezultat(n, 'FR', 2, 10, 0, DAN1).napredak
    expect(ukupnoZvjezdica(n)).toBe(4)
  })
})
