# igra/

Logika kviza i zvjezdica kao čiste funkcije (bez Reacta), s testovima (`npm test`):

- `nasumicno.ts`: miješanje (Fisher-Yates) i nasumični odabir; `rngSaSjemenom` za ponovljive testove.
- `kviz.ts`: `pripremiKviz` bira pitanja (koliko kaže `rules.json`), prevodi ih na jezik i miješa odgovore (točno/netočno se ne miješa).
- `zvjezdice.ts`: `izracunajZvjezdice` prema pragovima iz `rules.json`.
- `useKviz.ts`: React hook koji drži stanje jednog kviza (jedini dio s Reactom).

- `otkljucavanje.ts`: je li kontinent otključan, sljedeći cilj i koji su kontinenti upravo otključani (brojevi iz `rules.json`).
