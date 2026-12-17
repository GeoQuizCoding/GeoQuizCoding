# scripts/

Pomoćne skripte koje ne idu u aplikaciju.

## Priprema karte (korak 2): `pripremi-kartu.mjs`

Pretvara granice država iz Natural Earth u malu datoteku `public/data/svijet.topo.json` koju aplikacija učitava. Gotova datoteka je već u projektu, pa ovo treba pokrenuti samo ako želiš promijeniti podatke karte (npr. kontinent neke države).

1. Skini izvornu datoteku `ne_50m_admin_0_countries.geojson` iz GitHub repozitorija **nvkelso/natural-earth-vector**, mapa `geojson`:
   https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
2. Spremi je u `scripts/izvor/` (mapa se ne sprema u git).
3. Pokreni `npm run karta:pripremi`.

Skripta za svaku državu zadrži samo `iso` (iz `ISO_A2_EH`, jer `ISO_A2` za Francusku, Norvešku i Kosovo ima -99), `naziv` (`NAME`, zasad engleski) i `kontinent` (EU, AS, AF, NA, SA, OC, AN ili null). Ručni ispravci kontinenta (npr. Cipar u Europu, otočne države iz "Seven seas") su u tablici `ISPRAVCI_KONTINENTA` na vrhu skripte. Države bez valjanog ISO koda (Somaliland, Sjeverni Cipar, ledenjak Siachen) crtaju se, ali se ne mogu kliknuti.

Na kraju ispiše broj država, broj po kontinentu, države bez ISO koda, provjeru HR/FR/NO i veličinu datoteke (trenutno oko 490 KB, cilj je manje od 1,5 MB).

## Validator sadržaja (korak 3): `validiraj-sadrzaj.ts`

`npm run validiraj` pokreće `scripts/validiraj-sadrzaj.ts` (preko `tsx`). Provjerava `content/rules.json` i sve `content/countries/*.json` istim zod shemama koje koristi aplikacija, plus: ime datoteke = ISO kod, država postoji na karti i kontinent se poklapa, ID-jevi pitanja jedinstveni, ispravan indeks točnog odgovora, isti broj odgovora na hr i en, bez ponovljenih odgovora, dovoljno pitanja za kviz (upozorenje), pravila zvjezdica i kontinenata. Ispisuje greške po datoteci (s ID-jem pitanja) i sažetak. Izlazni kod je 1 ako ima grešaka.
