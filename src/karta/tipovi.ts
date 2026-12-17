// Tipovi karte. Karta zna samo ono što je u podacima karte: ISO kod, naziv i kontinent.
import type { FeatureCollection, Geometry } from 'geojson'

export type KodKontinenta = 'EU' | 'AS' | 'AF' | 'NA' | 'SA' | 'OC' | 'AN'

export interface DrzavaNaKarti {
  iso: string | null // null = nema valjanog ISO koda, crta se ali se ne može kliknuti
  naziv: string
  kontinent: KodKontinenta | null
}

export type DrzaveKarte = FeatureCollection<Geometry, DrzavaNaKarti>
