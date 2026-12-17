// Jednokratna priprema podataka karte (ne ide u aplikaciju).
// Ulaz:  scripts/izvor/ne_50m_admin_0_countries.geojson (Natural Earth, 1:50m)
// Izlaz: public/data/svijet.topo.json (TopoJSON, objekt "drzave")
// Svaka država zadržava samo tri svojstva: iso, naziv, kontinent.
// Pokretanje: npm run karta:pripremi
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { topology } from 'topojson-server'
import { presimplify, simplify, quantile } from 'topojson-simplify'
import { quantize } from 'topojson-client'

const ULAZ = fileURLToPath(new URL('./izvor/ne_50m_admin_0_countries.geojson', import.meta.url))
const IZLAZ = fileURLToPath(new URL('../public/data/svijet.topo.json', import.meta.url))

// Natural Earth naziv kontinenta -> naš kod. Sve ostalo (npr. "Seven seas") -> null.
const KONTINENTI = {
  Europe: 'EU',
  Asia: 'AS',
  Africa: 'AF',
  'North America': 'NA',
  'South America': 'SA',
  Oceania: 'OC',
  Antarctica: 'AN',
}

// Ručni ispravci kontinenta po ISO kodu. Natural Earth neke države stavlja
// drugdje nego što ih mi želimo u igri, a otočne države u "Seven seas".
const ISPRAVCI_KONTINENTA = {
  CY: 'EU', // Cipar: u NE je Azija, u igri je Europa (članica EU)
  MV: 'AS', // Maldivi: NE "Seven seas"
  IO: 'AS', // Britanski indijskooceanski teritorij: NE "Seven seas"
  SC: 'AF', // Sejšeli: NE "Seven seas"
  MU: 'AF', // Mauricijus: NE "Seven seas"
  SH: 'AF', // Sveta Helena: NE "Seven seas"
}

// Udio točaka koje ostaju nakon pojednostavljenja (1 = bez pojednostavljenja).
const ZADRZI_TOCAKA = 0.6

const izvor = JSON.parse(readFileSync(ULAZ, 'utf8'))

const znacajke = izvor.features.map((f) => {
  const p = f.properties
  // ISO_A2_EH umjesto ISO_A2: ISO_A2 za Francusku, Norvešku i Kosovo ima -99.
  const iso = p.ISO_A2_EH && p.ISO_A2_EH !== '-99' ? p.ISO_A2_EH : null
  const kontinent = (iso && ISPRAVCI_KONTINENTA[iso]) || KONTINENTI[p.CONTINENT] || null
  return {
    type: 'Feature',
    properties: { iso, naziv: p.NAME, kontinent },
    geometry: f.geometry,
  }
})

// Topologija (zajedničke granice se spremaju jednom), pojednostavljenje,
// pa kvantizacija ~1e5 (koordinate postaju mali cijeli brojevi, datoteka puno manja).
let topo = topology({ drzave: { type: 'FeatureCollection', features: znacajke } })
topo = presimplify(topo)
topo = simplify(topo, quantile(topo, ZADRZI_TOCAKA))
topo = quantize(topo, 1e5)

writeFileSync(IZLAZ, JSON.stringify(topo))

// Izvještaj
const poKontinentu = {}
for (const z of znacajke) {
  const k = z.properties.kontinent ?? 'null'
  poKontinentu[k] = (poKontinentu[k] ?? 0) + 1
}
const bezIso = znacajke.filter((z) => z.properties.iso === null).map((z) => z.properties.naziv)
const provjera = ['HR', 'FR', 'NO', 'XK', 'CY', 'MT', 'AD'].map((iso) => {
  const z = znacajke.find((x) => x.properties.iso === iso)
  return `${iso}=${z ? `${z.properties.naziv} (${z.properties.kontinent})` : 'NEMA'}`
})

console.log(`Država: ${znacajke.length}`)
console.log('Po kontinentu:', poKontinentu)
console.log(`Bez ISO koda (crtaju se, ne mogu se kliknuti): ${bezIso.join(', ') || 'nema'}`)
console.log(`Provjera: ${provjera.join(', ')}`)
console.log(`Veličina ${IZLAZ}: ${(statSync(IZLAZ).size / 1024).toFixed(0)} KB`)
