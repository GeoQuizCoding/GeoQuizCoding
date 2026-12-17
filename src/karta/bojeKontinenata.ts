// Boja svakog kontinenta na karti. Antarktika i države bez kontinenta su sive.
import type { KodKontinenta } from './tipovi.ts'

export const BOJA_SIVA = '#c3cad3'

export const BOJE_KONTINENATA: Record<KodKontinenta, string> = {
  EU: '#4f86d9', // plava
  AS: '#e0a035', // narančasto-žuta
  AF: '#d9694f', // crvenkasta
  NA: '#4fae7a', // zelena
  SA: '#9a6fd0', // ljubičasta
  OC: '#36b3c2', // tirkizna
  AN: BOJA_SIVA,
}

export function bojaKontinenta(kod: KodKontinenta | null): string {
  return kod ? BOJE_KONTINENATA[kod] : BOJA_SIVA
}

// Kontinenti koji se prikazuju u legendi (bez Antarktike), ovim redom.
export const KONTINENTI_U_LEGENDI: Exclude<KodKontinenta, 'AN'>[] = ['EU', 'AS', 'AF', 'NA', 'SA', 'OC']
