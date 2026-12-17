# sadrzaj/ (korak 3)

Kod koji opisuje i čita sadržaj iz mape `content/`. Ovdje se ne pišu pitanja ni pravila.

- `shema.ts`: zod sheme i tipovi (Tekst, Pitanje, Drzava, Pravila). Jedini opis formata; koriste ga i aplikacija i validator (`scripts/validiraj-sadrzaj.ts`).
- `ucitaj.ts`: ugrađuje `content/rules.json` i `content/countries/*.json` u aplikaciju. Izvozi `dohvatiPravila()`, `dohvatiDrzavu(iso)`, `imaSadrzaj(iso)`, `tekst(t, jezik?)` i `nazivDrzave(iso, jezik?)` (ime iz sadržaja, a za države bez sadržaja ime iz preglednika, `Intl.DisplayNames`). Podatke uvijek provjerava shemama (i u objavljenoj verziji): neispravna država se preskače (na karti piše "uskoro") i greška se prijavljuje kroz `src/greske/prijavi.ts`. `procitajDrzave(datoteke)` je ta provjera kao čista funkcija, s testovima u `ucitaj.test.ts`.
