// Nasumičnost na jednom mjestu. rng se može zamijeniti (u testovima fiksnim),
// pa su rezultati ponovljivi.

/** Generator slučajnih brojeva u [0, 1), isti oblik kao Math.random. */
export type Rng = () => number

/** Vraća NOVI niz s istim elementima u nasumičnom redoslijedu (Fisher-Yates). Ulaz se ne mijenja. */
export function promijesaj<T>(niz: readonly T[], rng: Rng = Math.random): T[] {
  const kopija = [...niz]
  for (let i = kopija.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[kopija[i], kopija[j]] = [kopija[j], kopija[i]]
  }
  return kopija
}

/** Jedan nasumični element niza, ili undefined za prazan niz. */
export function nasumicniElement<T>(niz: readonly T[], rng: Rng = Math.random): T | undefined {
  return niz.length === 0 ? undefined : niz[Math.floor(rng() * niz.length)]
}

/** Ponovljiv generator za testove (mulberry32): isto sjeme daje isti niz brojeva. */
export function rngSaSjemenom(sjeme: number): Rng {
  let a = sjeme >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
