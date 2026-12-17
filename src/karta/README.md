# karta/ (korak 2)

Komponenta karte svijeta i njezini pomoćni dijelovi. Karta samo crta države i javlja koja je kliknuta. Ne zna ništa o pitanjima, zvjezdicama ni pravilima: boje i tekst za hover dobiva izvana (props).

- `KartaSvijeta.tsx`: SVG karta, zoom/pomicanje (d3-zoom), hover, klik.
- `ucitajKartu.ts`: skida `public/data/svijet.topo.json` i pretvara ga u GeoJSON (jednom, pa iz memorije).
- `tipovi.ts`: `KodKontinenta`, `DrzavaNaKarti`.
- `bojeKontinenata.ts`: boja po kontinentu (Antarktika i nepoznato = siva).
