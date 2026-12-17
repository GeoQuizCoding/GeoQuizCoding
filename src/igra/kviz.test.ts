import { describe, expect, it } from 'vitest'
import { promijesaj, rngSaSjemenom, nasumicniElement } from './nasumicno.ts'
import { pripremiKviz, pripremiPitanje } from './kviz.ts'
import { DrzavaShema, PravilaShema, type Pitanje } from '../sadrzaj/shema.ts'
import hrJson from '../../content/countries/HR.json'
import pravilaJson from '../../content/rules.json'

const hr = DrzavaShema.parse(hrJson)
const pravila = PravilaShema.parse(pravilaJson)

describe('promijesaj', () => {
  it('čuva sve elemente i ne mijenja ulaz', () => {
    const ulaz = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    const kopija = [...ulaz]
    const izlaz = promijesaj(ulaz, rngSaSjemenom(1))
    expect(ulaz).toEqual(kopija)
    expect(izlaz).not.toBe(ulaz)
    expect([...izlaz].sort((a, b) => a - b)).toEqual(kopija)
  })

  it('uz isti rng daje isti rezultat, uz drugi drugačiji', () => {
    const ulaz = Array.from({ length: 20 }, (_, i) => i)
    expect(promijesaj(ulaz, rngSaSjemenom(42))).toEqual(promijesaj(ulaz, rngSaSjemenom(42)))
    expect(promijesaj(ulaz, rngSaSjemenom(42))).not.toEqual(promijesaj(ulaz, rngSaSjemenom(7)))
  })

  it('radi s praznim nizom i jednim elementom', () => {
    expect(promijesaj([])).toEqual([])
    expect(promijesaj(['a'])).toEqual(['a'])
  })
})

describe('nasumicniElement', () => {
  it('vraća element niza ili undefined za prazan niz', () => {
    expect(nasumicniElement([], rngSaSjemenom(1))).toBeUndefined()
    expect(['a', 'b', 'c']).toContain(nasumicniElement(['a', 'b', 'c'], rngSaSjemenom(3)))
  })
})

describe('pripremiPitanje', () => {
  const visestruki = hr.pitanja.find((p) => p.tip === 'visestruki') as Pitanje
  const tocnoNetocno = hr.pitanja.find((p) => p.tip === 'tocno-netocno') as Pitanje

  it('tocan nakon miješanja pokazuje na isti tekst kao prije', () => {
    for (let sjeme = 0; sjeme < 50; sjeme++) {
      for (const jezik of ['hr', 'en'] as const) {
        const q = pripremiPitanje(visestruki, jezik, rngSaSjemenom(sjeme))
        expect(q.odgovori[q.tocan]).toBe(visestruki.odgovori[jezik][visestruki.tocan])
        expect([...q.odgovori].sort()).toEqual([...visestruki.odgovori[jezik]].sort())
      }
    }
  })

  it('točan odgovor nije uvijek prvi (odgovori se stvarno miješaju)', () => {
    const pozicije = new Set<number>()
    for (let sjeme = 0; sjeme < 50; sjeme++) pozicije.add(pripremiPitanje(visestruki, 'hr', rngSaSjemenom(sjeme)).tocan)
    expect(pozicije.size).toBeGreaterThan(1)
  })

  it('točno/netočno se ne miješa: Točno je uvijek prvo', () => {
    for (let sjeme = 0; sjeme < 20; sjeme++) {
      const q = pripremiPitanje(tocnoNetocno, 'hr', rngSaSjemenom(sjeme))
      expect(q.odgovori).toEqual(['Točno', 'Netočno'])
      expect(q.tocan).toBe(tocnoNetocno.tocan)
    }
  })

  it('uzima tekst na traženom jeziku', () => {
    expect(pripremiPitanje(visestruki, 'en').tekst).toBe(visestruki.tekst.en)
  })
})

describe('pripremiKviz', () => {
  it('uzima onoliko pitanja koliko kaže rules.json, bez ponavljanja', () => {
    const kviz = pripremiKviz(hr, pravila, 'hr', rngSaSjemenom(5))
    expect(kviz).toHaveLength(Math.min(pravila.pitanjaPoKvizu, hr.pitanja.length))
    expect(new Set(kviz.map((p) => p.id)).size).toBe(kviz.length)
  })

  it('manje pitanja u pravilima -> kraći kviz', () => {
    expect(pripremiKviz(hr, { ...pravila, pitanjaPoKvizu: 3 }, 'hr')).toHaveLength(3)
  })

  it('država s manje pitanja nego u pravilima -> sva njezina pitanja', () => {
    expect(pripremiKviz(hr, { ...pravila, pitanjaPoKvizu: 50 }, 'hr')).toHaveLength(hr.pitanja.length)
  })

  it('isti rng -> isti kviz; drugi rng -> drugačiji redoslijed', () => {
    const a = pripremiKviz(hr, pravila, 'hr', rngSaSjemenom(1))
    expect(pripremiKviz(hr, pravila, 'hr', rngSaSjemenom(1))).toEqual(a)
    expect(pripremiKviz(hr, pravila, 'hr', rngSaSjemenom(2)).map((p) => p.id)).not.toEqual(a.map((p) => p.id))
  })

  it('ne mijenja ulazne podatke države', () => {
    const prije = JSON.stringify(hr)
    pripremiKviz(hr, pravila, 'hr', rngSaSjemenom(9))
    expect(JSON.stringify(hr)).toBe(prije)
  })
})
