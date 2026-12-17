import { afterEach, describe, expect, it, vi } from 'vitest'
import { dohvatiDrzavu, procitajDrzave } from './ucitaj.ts'

afterEach(() => vi.restoreAllMocks())

describe('procitajDrzave', () => {
  it('prihvaća ispravnu državu iz sadržaja', () => {
    const hr = dohvatiDrzavu('HR')
    expect(hr).toBeDefined()
    const drzave = procitajDrzave({ '/content/countries/HR.json': hr })
    expect(drzave.get('HR')?.naziv.hr).toBe('Hrvatska')
  })

  it('preskače državu s pokvarenim pitanjem, prijavi grešku i zadrži ostale', () => {
    const greska = vi.spyOn(console, 'error').mockImplementation(() => {})
    const hr = structuredClone(dohvatiDrzavu('HR')!)
    const ba = structuredClone(dohvatiDrzavu('BA')!)
    hr.pitanja[0].tocan = 7 // indeks izvan popisa odgovora

    const drzave = procitajDrzave({ '/content/countries/HR.json': hr, '/content/countries/BA.json': ba })

    expect(drzave.has('HR')).toBe(false)
    expect(drzave.has('BA')).toBe(true)
    expect(greska).toHaveBeenCalledOnce()
    expect(String(greska.mock.calls[0][0])).toContain('/content/countries/HR.json')
  })

  it('preskače datoteku koja uopće nije država', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(procitajDrzave({ '/content/countries/X.json': { nesto: 1 } }).size).toBe(0)
  })
})
