// Učitavanje sadržaja u aplikaciju. Sav sadržaj je u mapi content/ i ugrađuje se
// u aplikaciju pri izgradnji (bez servera i bez mrežnih zahtjeva).
// Podatke provjeravamo zod shemama i u objavljenoj verziji, ne samo u razvoju:
// npr. država s pokvarenim pitanjem tada se preskoči i na karti piše "uskoro",
// umjesto da se kviz sruši kod igrača. Prije objave ih ionako provjerava npm run validiraj.
import type { z } from 'zod'
import pravilaJson from '../../content/rules.json'
import { prijaviGresku } from '../greske/prijavi.ts'
import { DrzavaShema, PravilaShema, type Drzava, type Jezik, type Pravila, type Tekst } from './shema.ts'

function provjeri<T>(shema: z.ZodType<T>, podaci: unknown, izvor: string): T | undefined {
  const r = shema.safeParse(podaci)
  if (r.success) return r.data
  const popis = r.error.issues.map((g) => `  - ${g.path.map(String).join('.') || '(cijela datoteka)'}: ${g.message}`).join('\n')
  prijaviGresku('sadrzaj', r.error, `Sadržaj u ${izvor} ne valja (pokreni npm run validiraj):\n${popis}`)
  return undefined
}

/**
 * Iz učitanih JSON datoteka država (putanja -> sadržaj) složi popis ispravnih država po ISO kodu.
 * Neispravne se preskaču i prijavljuju; aplikacija radi dalje s ostalima.
 */
export function procitajDrzave(datoteke: Record<string, unknown>): Map<string, Drzava> {
  const rezultat = new Map<string, Drzava>()
  for (const [putanja, podaci] of Object.entries(datoteke)) {
    const drzava = provjeri(DrzavaShema, podaci, putanja)
    if (drzava) rezultat.set(drzava.iso, drzava)
  }
  return rezultat
}

// Bez pravila igra ne može raditi, pa neispravna pravila samo prijavimo i koristimo kakva jesu.
const pravila: Pravila = provjeri(PravilaShema, pravilaJson, 'content/rules.json') ?? (pravilaJson as Pravila)

// Sve datoteke content/countries/*.json, ugrađene pri izgradnji.
const drzave = procitajDrzave(import.meta.glob<unknown>('/content/countries/*.json', { eager: true, import: 'default' }))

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

/**
 * Tekst na traženom jeziku. Jezik je obavezan (bez zadane vrijednosti), da se ne može
 * slučajno prikazati zadani jezik umjesto onog koji je igrač odabrao (useJezik()).
 */
export function tekst(t: Tekst, jezik: Jezik): string {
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
export function nazivDrzave(iso: string, jezik: Jezik): string | undefined {
  const drzava = drzave.get(iso)
  return drzava ? tekst(drzava.naziv, jezik) : imePreglednika(iso, jezik)
}
