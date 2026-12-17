// Validator sadržaja: pregledava content/rules.json i sve content/countries/*.json
// i ispisuje točno gdje je greška. Pokreće se s: npm run validiraj
//
// Koristi ISTE zod sheme kao aplikacija (src/sadrzaj/shema.ts), pa format postoji samo na jednom mjestu.
// Greška = podaci se ne smiju pustiti igračima (izlazni kod 1). Upozorenje = vrijedi pogledati, ali ne blokira.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { basename, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { z } from 'zod'
import { DrzavaShema, PravilaShema } from '../src/sadrzaj/shema.ts'
import { mnozina } from '../src/i18n/hr.ts'

const KORIJEN = fileURLToPath(new URL('..', import.meta.url))
const MAPA_SADRZAJA = join(KORIJEN, 'content')
const MAPA_DRZAVA = join(MAPA_SADRZAJA, 'countries')
const DATOTEKA_PRAVILA = join(MAPA_SADRZAJA, 'rules.json')
const DATOTEKA_KARTE = join(KORIJEN, 'public', 'data', 'svijet.topo.json')

interface Nalaz {
  vrsta: 'greska' | 'upozorenje'
  poruka: string
}
const nalazi = new Map<string, Nalaz[]>() // ključ = putanja datoteke
const dodaj = (datoteka: string, vrsta: Nalaz['vrsta'], poruka: string) => {
  const kljuc = relative(KORIJEN, datoteka)
  nalazi.set(kljuc, [...(nalazi.get(kljuc) ?? []), { vrsta, poruka }])
}

/** Putanja polja kao "pitanja[3].odgovori.en". */
const putanjaPolja = (put: readonly PropertyKey[]) =>
  put.reduce<string>((s, dio) => (typeof dio === 'number' ? `${s}[${dio}]` : s ? `${s}.${String(dio)}` : String(dio)), '')

/** Učitaj JSON; ako ne valja, zabilježi grešku i vrati undefined. */
function citajJson(datoteka: string): unknown {
  try {
    return JSON.parse(readFileSync(datoteka, 'utf8'))
  } catch (e) {
    dodaj(datoteka, 'greska', `nije ispravan JSON: ${e instanceof Error ? e.message : String(e)}`)
    return undefined
  }
}

/** Pretvori zod greške u poruke. Za greške unutar pitanja dodaj i ID pitanja da se lako nađe. */
function zabiljeziZodGreske(datoteka: string, greske: z.core.$ZodIssue[], sirovo: unknown) {
  for (const g of greske) {
    let prefiks = ''
    if (g.path[0] === 'pitanja' && typeof g.path[1] === 'number') {
      const pitanja = (sirovo as { pitanja?: { id?: unknown }[] } | undefined)?.pitanja
      const id = pitanja?.[g.path[1]]?.id
      prefiks = `pitanje ${typeof id === 'string' ? id : `#${g.path[1] + 1}`}: `
    }
    dodaj(datoteka, 'greska', `${prefiks}${putanjaPolja(g.path) || '(cijela datoteka)'}: ${g.message}`)
  }
}

// --- Karta: koje države postoje i na kojem su kontinentu -----------------------
const kontinentNaKarti = new Map<string, string | null>()
{
  const karta = citajJson(DATOTEKA_KARTE) as
    | { objects?: { drzave?: { geometries?: { properties?: { iso?: string | null; kontinent?: string | null } }[] } } }
    | undefined
  for (const g of karta?.objects?.drzave?.geometries ?? []) {
    if (g.properties?.iso) kontinentNaKarti.set(g.properties.iso, g.properties.kontinent ?? null)
  }
  if (kontinentNaKarti.size === 0) dodaj(DATOTEKA_KARTE, 'greska', 'karta nema nijednu državu s ISO kodom')
}

// --- 1. i 5. rules.json ------------------------------------------------------------
let pitanjaPoKvizu: number | undefined
if (!existsSync(DATOTEKA_PRAVILA)) {
  dodaj(DATOTEKA_PRAVILA, 'greska', 'datoteka ne postoji')
} else {
  const sirovo = citajJson(DATOTEKA_PRAVILA)
  if (sirovo !== undefined) {
    const r = PravilaShema.safeParse(sirovo)
    if (r.success) pitanjaPoKvizu = r.data.pitanjaPoKvizu
    else zabiljeziZodGreske(DATOTEKA_PRAVILA, r.error.issues, sirovo)
  }
}

// --- 1.-4. države ------------------------------------------------------------------
const datotekeDrzava = existsSync(MAPA_DRZAVA)
  ? readdirSync(MAPA_DRZAVA)
      .filter((f) => f.endsWith('.json'))
      .sort()
  : []
let brojPitanja = 0

for (const ime of datotekeDrzava) {
  const datoteka = join(MAPA_DRZAVA, ime)
  const isoIzImena = basename(ime, '.json')
  const sirovo = citajJson(datoteka)
  if (sirovo === undefined) continue

  const r = DrzavaShema.safeParse(sirovo)
  if (!r.success) zabiljeziZodGreske(datoteka, r.error.issues, sirovo)

  // Provjere s kartom radimo i kad shema ne prođe, da se vidi što više grešaka odjednom.
  const { iso, kontinent, pitanja } = (sirovo ?? {}) as { iso?: unknown; kontinent?: unknown; pitanja?: unknown }
  if (typeof iso === 'string') {
    if (iso !== isoIzImena) {
      dodaj(datoteka, 'greska', `iso je "${iso}", a ime datoteke kaže "${isoIzImena}" (moraju biti isti)`)
    }
    if (!kontinentNaKarti.has(iso)) {
      dodaj(datoteka, 'greska', `država "${iso}" ne postoji na karti (public/data/svijet.topo.json)`)
    } else if (kontinentNaKarti.get(iso) !== kontinent) {
      dodaj(
        datoteka,
        'greska',
        `kontinent je "${String(kontinent)}", a na karti je "${String(kontinentNaKarti.get(iso))}"`,
      )
    }
  }

  const broj = Array.isArray(pitanja) ? pitanja.length : 0
  brojPitanja += broj
  if (pitanjaPoKvizu !== undefined && broj < pitanjaPoKvizu) {
    dodaj(datoteka, 'upozorenje', `ima ${broj} pitanja, a kviz traži ${pitanjaPoKvizu} (rules.json: pitanjaPoKvizu)`)
  }
}
if (datotekeDrzava.length === 0) dodaj(MAPA_DRZAVA, 'upozorenje', 'nema nijedne države')

// --- Ispis ---------------------------------------------------------------------------
let greske = 0
let upozorenja = 0
for (const [datoteka, lista] of nalazi) {
  console.log(`\n${datoteka}`)
  for (const n of lista) {
    if (n.vrsta === 'greska') greske++
    else upozorenja++
    console.log(`  ${n.vrsta === 'greska' ? 'GREŠKA     ' : 'UPOZORENJE '} ${n.poruka}`)
  }
}

console.log(
  `\n${mnozina(datotekeDrzava.length, 'država', 'države', 'država')}, ${mnozina(brojPitanja, 'pitanje', 'pitanja', 'pitanja')}, ` +
    `${mnozina(greske, 'greška', 'greške', 'grešaka')}, ${mnozina(upozorenja, 'upozorenje', 'upozorenja', 'upozorenja')}`,
)
if (greske === 0 && upozorenja === 0) console.log('Sve u redu')
else if (greske === 0) console.log('Nema grešaka (pogledaj upozorenja).')
process.exit(greske > 0 ? 1 : 0)
