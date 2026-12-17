# sadrzaj/ (korak 3)

Kod koji opisuje i čita sadržaj iz mape `content/`. Ovdje se ne pišu pitanja ni pravila.

- `shema.ts`: zod sheme i tipovi (Tekst, Pitanje, Drzava, Pravila). Jedini opis formata; koriste ga i aplikacija i validator (`scripts/validiraj-sadrzaj.ts`).
- `ucitaj.ts`: ugrađuje `content/rules.json` i `content/countries/*.json` u aplikaciju. Izvozi `dohvatiPravila()`, `dohvatiDrzavu(iso)`, `imaSadrzaj(iso)`, `tekst(t, jezik?)` i `nazivDrzave(iso, jezik?)` (ime iz sadržaja, a za države bez sadržaja ime iz preglednika, `Intl.DisplayNames`). U razvojnom načinu podatke provjerava shemama i greške ispisuje u konzolu.
