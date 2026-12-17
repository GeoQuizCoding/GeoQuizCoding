// Učitavanje sadržaja u aplikaciju. Sav sadržaj je u mapi content/ i ugrađuje se
// u aplikaciju pri izgradnji (bez servera i bez mrežnih zahtjeva).
// U razvojnom načinu podatke provjeravamo zod shemama i greške jasno ispisujemo u konzolu;
// prije objave ih ionako provjerava npm run validiraj.
import type { z } from 'zod'
import pravilaJson from '../../content/rules.json'
import { DrzavaShema, PravilaShema, type Drzava, type Jezik, type Pravila, type Tekst } from './shema.ts'

function provjeri<T>(shema: z.ZodType<T>, podaci: unknown, izvor: string): T | undefined {
  if (!import.meta.env.DEV) return podaci as T
  const r = shema.safeParse(podaci)
  if (r.success) return r.data
  const popis = r.error.issues.map((g) => `  - ${g.path.map(String).join('.') || '(cijela datoteka)'}: ${g.message}`).join('\n')
  console.error(`Sadržaj u ${izvor} ne valja (pokreni npm run validiraj):\n${popis}`)
  return undefined
}

const pravila: Pravila = provjeri(PravilaShema, pravilaJson, 'content/rules.json') ?? (pravilaJson as Pravila)

// Sve datoteke content/countries/*.json, ugrađene pri izgradnji.
const datoteke = import.meta.glob<unknown>('/content/countries/*.json', { eager: true, import: 'default' })

const drzave = new Map<string, Drzava>()
for (const [putanja, podaci] of Object.entries(datoteke)) {
  const drzava = provjeri(DrzavaShema, podaci, putanja)
  if (drzava) drzave.set(drzava.iso, drzava)
}

/** Pravila igre iz content/rules.json. */
export function dohvatiPravila(): Pravila {
  return pravila
}

/** Sadržaj države prema ISO kodu, ili undefined ako za nju još nema pitanja. */
export function dohvatiDrzavu(iso: string): Drzava | undefined {
  return drzave.get(iso)
}

/** Ima li država sadržaj (barem jedno pitanje). */
export function imaSadrzaj(iso: string): boolean {
  return (drzave.get(iso)?.pitanja.length ?? 0) > 0
}

/** Tekst na traženom jeziku (zadano: zadani jezik iz pravila). */
export function tekst(t: Tekst, jezik: Jezik = pravila.jezici.zadani): string {
  return t[jezik]
}

// Imena država koje još nemaju sadržaj daje sam preglednik (Intl.DisplayNames, podaci CLDR),
// pa ih ne moramo upisivati ručno za 200 država.
const imenaPreglednika = new Map<Jezik, Intl.DisplayNames>()
function imePreglednika(iso: string, jezik: Jezik): string | undefined {
  try {
    let imena = imenaPreglednika.get(jezik)
    if (!imena) {
      imena = new Intl.DisplayNames([jezik], { type: 'region', fallback: 'none' })
      imenaPreglednika.set(jezik, imena)
    }
    return imena.of(iso)
  } catch {
    return undefined // nepoznat kod ili preglednik bez podrške
  }
}

/**
 * Ime države na traženom jeziku: iz sadržaja (content/countries) ako postoji,
 * inače iz preglednika; undefined ako ga ni preglednik ne zna.
 */
export function nazivDrzave(iso: string, jezik: Jezik = pravila.jezici.zadani): string | undefined {
  const drzava = drzave.get(iso)
  return drzava ? tekst(drzava.naziv, jezik) : imePreglednika(iso, jezik)
}
