// Zod sheme za sadržaj igre (države, pitanja) i pravila (rules.json).
// Tipove izvodimo iz shema (z.infer), pa su sheme jedini izvor istine o formatu.
// Iste sheme koristi i aplikacija (src/sadrzaj/ucitaj.ts) i validator (scripts/validiraj-sadrzaj.ts).
import { z } from 'zod'
import type { KodKontinenta } from '../karta/tipovi.ts'

// Poruke o najčešćim greškama na hrvatskom (ostale ostaju zadane, na engleskom).
z.config({
  customError: (g) => {
    if (g.code === 'invalid_type') return g.input === undefined ? 'polje nedostaje' : `pogrešan tip, očekuje se ${g.expected}`
    if (g.code === 'invalid_value') return `dopuštene vrijednosti: ${g.values.map((v) => JSON.stringify(v)).join(', ')}`
    if (g.code === 'unrecognized_keys') return `nepoznato polje: ${g.keys.join(', ')}`
    return undefined
  },
})

// Kodovi kontinenata moraju odgovarati onima na karti (src/karta/tipovi.ts).
export const KODOVI_KONTINENATA = ['EU', 'AS', 'AF', 'NA', 'SA', 'OC', 'AN'] as const satisfies readonly KodKontinenta[]
export const KodKontinentaShema = z.enum(KODOVI_KONTINENATA)

export const JEZICI = ['hr', 'en'] as const
export type Jezik = (typeof JEZICI)[number]

// Fiksni odgovori za pitanja tipa točno/netočno (točan odgovor je indeks u ovom nizu).
export const ODGOVORI_TOCNO_NETOCNO: Record<Jezik, readonly string[]> = {
  hr: ['Točno', 'Netočno'],
  en: ['True', 'False'],
}

const NeprazanTekst = z.string().trim().min(1, 'tekst ne smije biti prazan')

/** Tekst na svim podržanim jezicima. Oba jezika su obavezna. */
export const TekstShema = z.object({ hr: NeprazanTekst, en: NeprazanTekst })

export const KATEGORIJE = [
  'hrana',
  'glazba',
  'povijest',
  'znamenitosti',
  'obicaji',
  'sport',
  'priroda',
  'geografija',
] as const
export type Kategorija = (typeof KATEGORIJE)[number]

export const PitanjeShema = z
  .object({
    id: z.string().regex(/^[A-Z]{2}-\d{3}$/, 'ID mora imati oblik "HR-001" (ISO kod, crtica, 3 znamenke)'),
    tip: z.enum(['visestruki', 'tocno-netocno']),
    tekst: TekstShema,
    odgovori: z.object({ hr: z.array(NeprazanTekst), en: z.array(NeprazanTekst) }),
    tocan: z.number().int('tocan mora biti cijeli broj').min(0, 'tocan ne smije biti negativan'),
    kategorija: z.enum(KATEGORIJE),
    tezina: z.literal([1, 2, 3]),
    izvor: z.url('izvor mora biti poveznica (https://...)').optional(),
  })
  .strict()
  .superRefine((p, ctx) => {
    const ocekivano = p.tip === 'visestruki' ? 4 : 2
    for (const jezik of JEZICI) {
      const odgovori = p.odgovori[jezik]
      if (odgovori.length !== ocekivano) {
        ctx.addIssue({
          code: 'custom',
          path: ['odgovori', jezik],
          message: `pitanje tipa '${p.tip}' mora imati točno ${ocekivano} odgovora, a ima ${odgovori.length}`,
        })
      }
      const vidjeni = new Set<string>()
      odgovori.forEach((o, i) => {
        const kljuc = o.trim().toLowerCase()
        if (vidjeni.has(kljuc)) {
          ctx.addIssue({ code: 'custom', path: ['odgovori', jezik, i], message: `odgovor "${o}" se ponavlja` })
        }
        vidjeni.add(kljuc)
      })
      if (p.tip === 'tocno-netocno' && odgovori.join('|') !== ODGOVORI_TOCNO_NETOCNO[jezik].join('|')) {
        ctx.addIssue({
          code: 'custom',
          path: ['odgovori', jezik],
          message: `točno/netočno pitanje mora imati odgovore ${JSON.stringify(ODGOVORI_TOCNO_NETOCNO[jezik])}`,
        })
      }
    }
    if (p.odgovori.hr.length !== p.odgovori.en.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['odgovori'],
        message: `hr ima ${p.odgovori.hr.length} odgovora, a en ${p.odgovori.en.length}; moraju imati jednako`,
      })
    }
    const najmanjeOdgovora = Math.min(p.odgovori.hr.length, p.odgovori.en.length)
    if (p.tocan >= najmanjeOdgovora) {
      ctx.addIssue({
        code: 'custom',
        path: ['tocan'],
        message: `tocan je ${p.tocan}, a dopušteno je 0 do ${najmanjeOdgovora - 1} (indeks u popisu odgovora)`,
      })
    }
  })

export const DrzavaShema = z
  .object({
    iso: z.string().regex(/^[A-Z]{2}$/, 'iso mora biti dva velika slova (npr. "HR")'),
    kontinent: KodKontinentaShema,
    naziv: TekstShema,
    znateLiDa: z.array(TekstShema).min(1, 'treba barem jedna činjenica "znate li da"'),
    pitanja: z.array(PitanjeShema),
  })
  .strict()
  .superRefine((d, ctx) => {
    const vidjeni = new Set<string>()
    d.pitanja.forEach((p, i) => {
      if (!p.id.startsWith(`${d.iso}-`)) {
        ctx.addIssue({ code: 'custom', path: ['pitanja', i, 'id'], message: `ID "${p.id}" mora počinjati s "${d.iso}-"` })
      }
      if (vidjeni.has(p.id)) {
        ctx.addIssue({ code: 'custom', path: ['pitanja', i, 'id'], message: `ID "${p.id}" se ponavlja` })
      }
      vidjeni.add(p.id)
    })
  })

export const PravilaShema = z
  .object({
    verzija: z.number().int().positive(),
    pitanjaPoKvizu: z.number().int().positive(),
    zvjezdice: z
      .array(
        z.object({
          broj: z.literal([1, 2, 3]),
          minPostotak: z.number().min(1, 'prag mora biti 1-100').max(100, 'prag mora biti 1-100'),
        }),
      )
      .min(1),
    kontinenti: z
      .array(
        z.object({
          kod: KodKontinentaShema,
          redoslijed: z.number().int().positive(),
          potrebnoZvjezdica: z.number().int().min(0),
          besplatno: z.boolean(),
        }),
      )
      .min(1),
    jezici: z.object({ zadani: z.literal('hr'), podrzani: z.array(z.enum(JEZICI)).min(1) }),
  })
  .strict()
  .superRefine((r, ctx) => {
    r.zvjezdice.forEach((z, i) => {
      const prethodni = r.zvjezdice[i - 1]
      if (prethodni && (z.broj <= prethodni.broj || z.minPostotak <= prethodni.minPostotak)) {
        ctx.addIssue({
          code: 'custom',
          path: ['zvjezdice', i],
          message: 'zvjezdice moraju biti poredane rastuće (i broj i minPostotak veći od prethodnog)',
        })
      }
    })
    const kodovi = new Set<string>()
    r.kontinenti.forEach((k, i) => {
      if (kodovi.has(k.kod)) {
        ctx.addIssue({ code: 'custom', path: ['kontinenti', i, 'kod'], message: `kontinent ${k.kod} se ponavlja` })
      }
      kodovi.add(k.kod)
      if (k.redoslijed === 1 && (!k.besplatno || k.potrebnoZvjezdica !== 0)) {
        ctx.addIssue({
          code: 'custom',
          path: ['kontinenti', i],
          message: `kontinent ${k.kod} ima redoslijed 1, pa mora biti besplatan i tražiti 0 zvjezdica`,
        })
      }
    })
    if (!r.kontinenti.some((k) => k.redoslijed === 1)) {
      ctx.addIssue({ code: 'custom', path: ['kontinenti'], message: 'nijedan kontinent nema redoslijed 1 (početni)' })
    }
    if (!r.jezici.podrzani.includes(r.jezici.zadani)) {
      ctx.addIssue({ code: 'custom', path: ['jezici', 'podrzani'], message: 'zadani jezik mora biti među podržanima' })
    }
  })

export type Tekst = z.infer<typeof TekstShema>
export type Pitanje = z.infer<typeof PitanjeShema>
export type Drzava = z.infer<typeof DrzavaShema>
export type Pravila = z.infer<typeof PravilaShema>
