import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { KLJUC_NAPRETKA, obrisiNapredak, spremiNapredak, ucitajNapredak } from './spremiste.ts'
import { prazanNapredak, type Napredak } from './tipovi.ts'

/** Jednostavan localStorage u memoriji (testovi se vrte u Nodeu, bez preglednika). */
function lazniLocalStorage(): Storage {
  const podaci = new Map<string, string>()
  return {
    get length() {
      return podaci.size
    },
    clear: () => podaci.clear(),
    getItem: (k) => podaci.get(k) ?? null,
    key: (i) => [...podaci.keys()][i] ?? null,
    removeItem: (k) => void podaci.delete(k),
    setItem: (k, v) => void podaci.set(k, String(v)),
  }
}

const primjer: Napredak = {
  verzija: 1,
  drzave: {
    HR: { zvjezdice: 3, najboljiRezultat: 9, ukupnoPitanja: 10, brojIgranja: 2, zadnjeIgrano: '2026-12-02T10:00:00.000Z' },
  },
}

describe('spremište napretka', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', lazniLocalStorage())
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('bez zapisa -> prazan napredak', () => {
    expect(ucitajNapredak()).toEqual(prazanNapredak())
  })

  it('spremi pa učitaj vraća isto', () => {
    spremiNapredak(primjer)
    expect(ucitajNapredak()).toEqual(primjer)
  })

  it('pokvaren JSON -> prazan napredak i upozorenje, bez greške', () => {
    localStorage.setItem(KLJUC_NAPRETKA, '{besmislica')
    expect(ucitajNapredak()).toEqual(prazanNapredak())
    expect(console.warn).toHaveBeenCalled()
  })

  it('krivi oblik ili nepoznata verzija -> prazan napredak', () => {
    localStorage.setItem(KLJUC_NAPRETKA, JSON.stringify({ ...primjer, verzija: 2 }))
    expect(ucitajNapredak()).toEqual(prazanNapredak())
    localStorage.setItem(KLJUC_NAPRETKA, JSON.stringify({ verzija: 1, drzave: { HR: { zvjezdice: 7 } } }))
    expect(ucitajNapredak()).toEqual(prazanNapredak())
    localStorage.setItem(KLJUC_NAPRETKA, '42')
    expect(ucitajNapredak()).toEqual(prazanNapredak())
  })

  it('obrisiNapredak briše zapis', () => {
    spremiNapredak(primjer)
    obrisiNapredak()
    expect(localStorage.getItem(KLJUC_NAPRETKA)).toBeNull()
    expect(ucitajNapredak()).toEqual(prazanNapredak())
  })

  it('nedostupno spremište (npr. privatni način) ne ruši igru', () => {
    const pokvareno = lazniLocalStorage()
    pokvareno.getItem = () => {
      throw new Error('SecurityError')
    }
    pokvareno.setItem = () => {
      throw new Error('QuotaExceededError')
    }
    vi.stubGlobal('localStorage', pokvareno)
    expect(() => spremiNapredak(primjer)).not.toThrow()
    expect(ucitajNapredak()).toEqual(prazanNapredak())
  })
})
