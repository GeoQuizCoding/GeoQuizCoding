// Boje karte kao ploče igre (korak 5), na jednom mjestu.
// Karta (src/karta/) i dalje ne zna ništa o igri: EkranKarta iz ovoga računa boju i šalje je karti.
import { BOJA_SIVA, bojaKontinenta } from '../karta/bojeKontinenata.ts'
import type { KodKontinenta } from '../karta/tipovi.ts'

/** Zaključan kontinent (i područja izvan igre, npr. Antarktika). */
export const BOJA_ZAKLJUCANO = BOJA_SIVA

/** Osvojena država: sve jača zlatna za 1, 2 i 3 zvjezdice (indeks = broj zvjezdica). */
export const BOJE_OSVOJENO = ['', '#f7df8e', '#f0c133', '#d99400'] as const

/** Koliko bijele miješamo u boju kontinenta za države koje još nemaju pitanja. */
const BLIJEDO = 0.6

/** Pomiješa hex boju s bijelom (udio 0-1 bijele). */
export function posvijetli(hex: string, udio: number): string {
  const broj = Number.parseInt(hex.slice(1), 16)
  const kanali = [(broj >> 16) & 255, (broj >> 8) & 255, broj & 255]
  return `#${kanali
    .map((c) => Math.round(c + (255 - c) * udio).toString(16).padStart(2, '0'))
    .join('')}`
}

export interface StanjeDrzave {
  otkljucan: boolean // je li kontinent otključan
  zvjezdice: number // osvojene zvjezdice (0 = nije osvojena)
  imaSadrzaj: boolean // ima li država pitanja
}

/** Boja države prema stanju igre. */
export function bojaIgre(kontinent: KodKontinenta | null, s: StanjeDrzave): string {
  if (!s.otkljucan) return BOJA_ZAKLJUCANO
  if (s.zvjezdice > 0) return BOJE_OSVOJENO[Math.min(3, s.zvjezdice)]
  if (s.imaSadrzaj) return bojaKontinenta(kontinent)
  return posvijetli(bojaKontinenta(kontinent), BLIJEDO)
}

/** Boja za legendu "uskoro" (blijeda boja kontinenta). */
export const bojaUskoro = (kontinent: KodKontinenta) => posvijetli(bojaKontinenta(kontinent), BLIJEDO)
