import { describe, expect, it } from 'vitest'
import { en } from './en.ts'
import { hr } from './hr.ts'
import { jeJezik, pocetniJezik, TEKSTOVI } from './jezik.ts'

describe('pocetniJezik', () => {
  const podrzani = ['hr', 'en'] as const

  it('prednost ima jezik koji je igrač već odabrao', () => {
    expect(pocetniJezik('en', ['hr-HR'], [...podrzani], 'hr')).toBe('en')
  })

  it('bez spremljenog jezika uzima jezik preglednika', () => {
    expect(pocetniJezik(null, ['en-US', 'hr'], [...podrzani], 'hr')).toBe('en')
  })

  it('bosanski i srpski preglednik dobivaju hrvatsko sučelje', () => {
    expect(pocetniJezik(null, ['bs-BA'], [...podrzani], 'en')).toBe('hr')
    expect(pocetniJezik(null, ['sr-Latn-RS'], [...podrzani], 'en')).toBe('hr')
  })

  it('preskače nepodržane jezike preglednika', () => {
    expect(pocetniJezik(null, ['de-DE', 'en-GB'], [...podrzani], 'hr')).toBe('en')
  })

  it('nepoznat spremljeni zapis i nepoznat preglednik daju zadani jezik', () => {
    expect(pocetniJezik('xx', ['de'], [...podrzani], 'hr')).toBe('hr')
    expect(pocetniJezik(null, [], [...podrzani], 'hr')).toBe('hr')
  })

  it('ne vraća jezik koji pravila ne podržavaju', () => {
    expect(pocetniJezik('en', ['en'], ['hr'], 'hr')).toBe('hr')
  })
})

describe('jeJezik', () => {
  it('prepoznaje samo podržane oznake', () => {
    expect(jeJezik('hr')).toBe(true)
    expect(jeJezik('en')).toBe(true)
    expect(jeJezik('de')).toBe(false)
    expect(jeJezik(null)).toBe(false)
  })
})

/** Svi ključevi rječnika kao putanje ("karta.naslov"), da se vidi točno koji fali. */
function kljucevi(o: object, prefiks = ''): string[] {
  return Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v) ? kljucevi(v, `${prefiks}${k}.`) : [`${prefiks}${k}`],
  )
}

describe('rječnici tekstova', () => {
  it('svaki jezik ima iste ključeve kao hrvatski', () => {
    for (const t of Object.values(TEKSTOVI)) expect(kljucevi(t).sort()).toEqual(kljucevi(hr).sort())
  })

  it('nijedan tekst nije prazan', () => {
    for (const t of Object.values(TEKSTOVI)) {
      for (const putanja of kljucevi(t)) {
        const v = putanja.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], t)
        if (typeof v === 'string') expect(v.trim(), putanja).not.toBe('')
      }
    }
  })

  it('engleski spaja kontinente bez padeža', () => {
    expect(en.rezultat.otkljucano(['NA', 'SA'])).toBe('🔓 You unlocked North and South America!')
    expect(en.karta.cilj(5, ['AS'])).toBe('5 more ★ to Asia')
    expect(en.karta.zakljucano(1, 'AF')).toBe('Locked: collect 1 more star to unlock Africa.')
  })

  it('hrvatski i dalje koristi padeže', () => {
    expect(hr.rezultat.otkljucano(['NA', 'SA'])).toBe('🔓 Otključao si Sjevernu i Južnu Ameriku!')
    expect(hr.karta.cilj(5, ['AS'])).toBe('Još 5 ★ do Azije')
  })
})
