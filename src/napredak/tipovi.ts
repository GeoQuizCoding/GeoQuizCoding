// Oblik spremljenog napretka. Tipove izvodimo iz zod shema (z.infer), kao i za sadržaj,
// pa ista shema provjerava i zapis koji pročitamo iz preglednika.
import { z } from 'zod'

export const NapredakDrzaveShema = z.object({
  zvjezdice: z.literal([0, 1, 2, 3]), // najbolji broj zvjezdica (nikad se ne smanjuje)
  najboljiRezultat: z.number().int().min(0), // točnih u najboljoj igri
  ukupnoPitanja: z.number().int().min(0), // koliko je pitanja imala ta najbolja igra
  brojIgranja: z.number().int().min(0),
  zadnjeIgrano: z.string(), // ISO datum, npr. "2026-12-02T21:58:01.000Z"
})

export const NapredakShema = z.object({
  verzija: z.literal(1),
  drzave: z.record(z.string(), NapredakDrzaveShema), // ključ je ISO kod države
})

export type NapredakDrzave = z.infer<typeof NapredakDrzaveShema>
export type Napredak = z.infer<typeof NapredakShema>

/** Napredak novog igrača: ništa odigrano. */
export function prazanNapredak(): Napredak {
  return { verzija: 1, drzave: {} }
}
