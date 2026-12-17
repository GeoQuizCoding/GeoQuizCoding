// Jedno mjesto kroz koje prolazi svaka greška u aplikaciji.
// Zasad je samo ispisuje u konzolu preglednika. Kad dođe slanje grešaka (npr. Sentry),
// mijenja se samo ova datoteka, a ostatak koda ostaje isti.

/** Odakle greška dolazi; pomaže pri čitanju ispisa. */
export type IzvorGreske = 'prikaz' | 'karta' | 'sadrzaj' | 'spremanje' | 'neuhvaceno'

export function prijaviGresku(izvor: IzvorGreske, greska: unknown, dodatno?: string): void {
  console.error(`[${izvor}]${dodatno ? ` ${dodatno}` : ''}`, greska)
}

/**
 * Hvata greške izvan Reacta: u klikovima, odgođenim pozivima i obećanjima (Promise)
 * koja nitko ne obradi. Te greške ne ruše prikaz, ali bez ovoga nestanu bez traga.
 */
export function slusajNeuhvaceneGreske(): void {
  window.addEventListener('error', (e) => prijaviGresku('neuhvaceno', e.error ?? e.message))
  window.addEventListener('unhandledrejection', (e) => prijaviGresku('neuhvaceno', e.reason))
}
