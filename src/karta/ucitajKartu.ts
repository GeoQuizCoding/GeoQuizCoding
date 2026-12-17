// Učitava podatke karte (TopoJSON iz public/data) i pretvara ih u GeoJSON.
// Rezultat se pamti u memoriji, pa se datoteka skida samo jednom.
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { DrzavaNaKarti, DrzaveKarte } from './tipovi.ts'

type TopologijaSvijeta = Topology<{ drzave: GeometryCollection<DrzavaNaKarti> }>

let kes: Promise<DrzaveKarte> | null = null

export function ucitajKartu(): Promise<DrzaveKarte> {
  if (!kes) {
    kes = fetch(`${import.meta.env.BASE_URL}data/svijet.topo.json`)
      .then((odgovor) => {
        if (!odgovor.ok) throw new Error(`HTTP ${odgovor.status}`)
        return odgovor.json() as Promise<TopologijaSvijeta>
      })
      .then((topo) => feature(topo, topo.objects.drzave) as DrzaveKarte)
      .catch((greska: unknown) => {
        kes = null // sljedeći pokušaj neka ponovno skine datoteku
        throw greska
      })
  }
  return kes
}
