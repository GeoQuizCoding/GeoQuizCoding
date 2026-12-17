import { describe, expect, it } from 'vitest'
import { napisiAdresu, procitajAdresu } from './adresa.ts'

describe('procitajAdresu', () => {
  it('prazna adresa i #/ su karta', () => {
    expect(procitajAdresu('')).toEqual({ vrsta: 'karta' })
    expect(procitajAdresu('#')).toEqual({ vrsta: 'karta' })
    expect(procitajAdresu('#/')).toEqual({ vrsta: 'karta' })
  })

  it('čita kviz i rezultat, kod države velikim slovima', () => {
    expect(procitajAdresu('#/kviz/HR')).toEqual({ vrsta: 'kviz', iso: 'HR' })
    expect(procitajAdresu('#/kviz/ba')).toEqual({ vrsta: 'kviz', iso: 'BA' })
    expect(procitajAdresu('#/rezultat/HR/')).toEqual({ vrsta: 'rezultat', iso: 'HR' })
  })

  it('neispravna adresa vraća kartu umjesto greške', () => {
    for (const hash of ['#/kviz', '#/kviz/HRV', '#/kviz/1A', '#/nesto/HR', '#/kviz/HR/x', '#/kviz/%E0']) {
      expect(procitajAdresu(hash)).toEqual({ vrsta: 'karta' })
    }
  })
})

describe('napisiAdresu', () => {
  it('piše adresu koju procitajAdresu čita natrag', () => {
    expect(napisiAdresu({ vrsta: 'karta' })).toBe('#/')
    for (const m of [{ vrsta: 'kviz', iso: 'HR' }, { vrsta: 'rezultat', iso: 'BA' }] as const) {
      expect(procitajAdresu(napisiAdresu(m))).toEqual(m)
    }
  })
})
