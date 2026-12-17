# i18n: tekstovi sučelja

- `hr.ts`: hrvatski, "glavni" rječnik. Njegov oblik je tip `Tekstovi`.
- `en.ts`: engleski, mora imati isti oblik (provjera tipova i test `jezik.test.ts` javljaju ako nešto fali).
- `jezik.ts`: popis jezika (`TEKSTOVI`), izbor početnog jezika i hook `useJezik()`.
- `JezikProvider.tsx`: drži odabrani jezik za cijelu aplikaciju i pamti ga (ključ `osvajanje-svijeta:jezik`, zasebno od napretka).

Komponente nikad ne uvoze `hr.ts` izravno. Umjesto toga:

```tsx
const { t, jezik } = useJezik()
<h2>{t.karta.naslov}</h2>
<p>{tekst(drzava.naziv, jezik)}</p>   // sadržaj iz content/ na istom jeziku
```

Novi jezik (npr. njemački): napravi `de.ts` po uzoru na `en.ts`, dodaj `'de'` u `JEZICI` (src/sadrzaj/shema.ts),
jedan red u `TEKSTOVI` i `NAZIVI_JEZIKA`, i `"de"` u `jezici.podrzani` u content/rules.json.
Sadržaj država tada mora imati i `de` tekstove (validator to provjerava).
