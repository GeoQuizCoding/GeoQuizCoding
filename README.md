# Osvajanje svijeta

Web igra: igrač na karti svijeta bira državu, rješava kviz opće kulture o njoj i skuplja zvjezdice koje otključavaju kontinente.

## Stanje: završeni svi koraci prototipa (5 od 5)

**Korak 1: kostur aplikacije s tri ekrana.** Ekrani Karta, Kviz i Rezultat i prelazak između njih (karta → kviz → rezultat → karta). Kviz još šalje izmišljeni rezultat 7 / 10.

**Korak 2: klikabilna karta svijeta po kontinentima.** Privremeni gumb "Hrvatska" zamijenila je prava karta svijeta (Natural Earth 1:50m, D3):

- svaki kontinent ima svoju boju, Antarktika je siva, ispod karte je legenda;
- prelazak mišem osvijetli državu i pokaže njezino ime;
- povećavanje kotačićem, prstima ili gumbima + / − / ⟲, pomicanje povlačenjem (mišem i dodirom); povlačenje ne otvara kviz;
- klik ili dodir na državu otvara kviz s njezinim ISO kodom (Hrvatska → "Kviz: HR", Francuska → "Kviz: FR", Norveška → "Kviz: NO");
- podaci karte su u `public/data/svijet.topo.json` (oko 490 KB), pripremljeni skriptom `npm run karta:pripremi` (vidi `scripts/README.md`);
- `vite.config.ts` ima `base: './'` (potrebno za mobilni paket).

Napomene: Rusija je u Natural Earth svrstana u Europu, a Turska u Aziju; to se mijenja u tablici ispravaka u skripti. Najmanje države (Vatikan, Monako) jedva se vide i kod najvećeg povećanja; za njih kasnije dodajemo točku na karti.

**Korak 3: format podataka, pravila i provjera sadržaja.**

- `content/rules.json`: broj pitanja po kvizu (10), pragovi zvjezdica (50 / 70 / 90 %), redoslijed i otključavanje kontinenata (Europa besplatna; Amerike 30, Azija 70, Afrika 110, Oceanija 150 ukupno skupljenih zvjezdica), jezici hr i en. Brojeve mijenjate ovdje, kod se ne dira.
- `content/countries/HR.json`: Hrvatska s tri "znate li da" činjenice i 10 pitanja na hrvatskom i engleskom. Točan odgovor je u datoteci uvijek prvi; igra će ih miješati u koraku 4.
- `src/sadrzaj/shema.ts` (zod sheme, iz njih se izvode tipovi) i `src/sadrzaj/ucitaj.ts` (učitavanje u aplikaciju).
- `npm run validiraj`: provjera sadržaja, točno kaže datoteku, ID pitanja i što ne valja (vidi `scripts/README.md`). Format i dodavanje nove države opisani su u `content/README.md`.
- Ekran kviza: Hrvatska → "Hrvatska: 10 pitanja", država bez sadržaja (npr. Italija) → "Uskoro" i gumb natrag.
- Imena država na karti (hover) sada su hrvatska: za države sa sadržajem iz `content/`, za ostale iz preglednika (`Intl.DisplayNames`), pa ih ne treba upisivati ručno. Samo tri područja bez ISO koda (Somaliland, N. Cyprus, Siachen Glacier) ostaju na engleskom.

**Korak 4: kviz za Hrvatsku sa zvjezdicama i karticom "Znate li da".**

- Klik na Hrvatsku otvara pravi kviz: "Pitanje X / 10", traka napretka, kategorija (npr. Povijest), pitanje i 4 odgovora (2 za točno/netočno).
- Pitanja i odgovori se svaki put miješaju (točno/netočno ostaje "Točno" pa "Netočno"). Broj pitanja dolazi iz `rules.json`.
- Nakon odgovora: točan postaje zelen s ✓, krivi crven s ✗, ostali se zaključaju, poruka "Točno!" ili "Netočno, točan odgovor je: ...", gumb "Dalje" (na zadnjem pitanju "Pogledaj rezultat").
- "Odustani" traži potvrdu u malom prozoru unutar aplikacije.
- Ekran rezultata: "8 / 10 točnih", 0 do 3 zvjezdice koje se redom upale (bez animacije ako je u sustavu uključeno smanjeno kretanje), poruka prema broju zvjezdica, kartica "Znate li da..." s jednom nasumičnom činjenicom, gumbi "Igraj ponovno" i "Natrag na kartu".
- Zvjezdice se računaju samo iz pragova u `rules.json` (zadano 50 / 70 / 90 %): 10 i 9 točnih → 3, 8 i 7 → 2, 6 i 5 → 1, 4 i manje → 0.
- Logika je u `src/igra/` kao čiste funkcije s testovima (Vitest, `npm test`, 25 testova). Napredak se još ne sprema (korak 5).

**Sadržaj nakon prototipa:**

- `content/countries/BA.json`: Bosna i Hercegovina, 10 pitanja (hrana, glazba, povijest, znamenitosti, običaji, sport, geografija) i tri "znate li da" činjenice na hrvatskom i engleskom. Klik na BiH na karti otvara njezin kviz.

**Korak 5: spremanje napretka i otključavanje kontinenata.**

- Napredak se sprema u preglednik (localStorage, ključ `osvajanje-svijeta:napredak:v1`) i ostaje i nakon zatvaranja preglednika. Pamti se najbolji rezultat po državi: lošija igra nikad ne oduzima zvjezdice.
- Gore na karti je traka: "★ 3" (ukupno zvjezdica) i "Još 27 ★ do Sjeverne i Južne Amerike" (ili "Sve otključano!").
- Karta je ploča igre: Europa u svojoj boji, osvojene države zlatne (sve jača zlatna za 1, 2 i 3 ★), države bez pitanja blijede, zaključani kontinenti sivi. Legenda pokazuje lokot uz zaključane kontinente.
- Hover: "Hrvatska ★★★", "Italija (uskoro)", "Brazil (zaključano)".
- Klik na zaključanu državu pokaže poruku na karti "Zaključano: skupi još 30 ★ za Južnu Ameriku." (ne otvara kviz); otključana država bez pitanja: "Italija: pitanja uskoro.". Kviz za zaključani kontinent blokiran je i u `App.tsx`, ne samo na karti.
- Ekran rezultata: "Novi rekord!" kad je ponovljena igra bolja od prijašnje, "Država zadržava najbolji rezultat: ★★★" kad je lošija, i "🔓 Otključao si Sjevernu i Južnu Ameriku!" kad igra otključa kontinent.
- Gumb ⚙ na traci → "Obriši napredak" s potvrdom.
- Pokvaren ili nepoznat zapis u localStorageu ne ruši igru: napredak se vrati na početak (u konzoli je upozorenje).
- Kod: `src/napredak/` (spremište, čiste funkcije, hook `useNapredak`), `src/igra/otkljucavanje.ts`, boje igre u `src/ekrani/bojeIgre.ts`. Karta (`src/karta/`) nije mijenjana. Brojevi za otključavanje su i dalje samo u `content/rules.json`.
- Testovi: 49 (`npm test`), novi za otključavanje, bilježenje rezultata i spremište (pokvaren JSON, nedostupno spremište).

## Što dalje

1. **Više sadržaja za Europu**: dodati države u `content/countries/` (format u `content/README.md`), nakon svake `npm run validiraj`. Uz zadana pravila za Amerike treba 30 ★, dakle barem 10 europskih država.
2. **Engleski jezik**: `src/i18n/en.ts` u istom obliku kao `hr.ts` i izbor jezika (sadržaj je već dvojezičan).
3. **Objava na internetu**: `npm run build` i mapa `dist/` na besplatni hosting (npr. Netlify, Vercel, GitHub Pages).
4. **Mobilna aplikacija**: Capacitor; za spremanje se mijenja samo `src/napredak/spremiste.ts`.
5. **Male države** (Vatikan, Monako, Malta) kao točke na karti.

## Kako pokrenuti

Potreban je Node.js 20 ili noviji.

```bash
npm install        # jednom, instalira ovisnosti
npm run dev        # pokreće aplikaciju, otvori adresu koju ispiše (obično http://localhost:5173)
npm run typecheck  # provjera tipova (TypeScript)
npm run build      # gradi gotovu verziju u mapu dist/
npm test           # automatski testovi logike igre (miješanje, zvjezdice)
npm run lint       # provjera koda (oxlint)
npm run validiraj  # provjera sadržaja u content/ (pokreni nakon svake promjene)
npm run karta:pripremi  # samo kad se mijenjaju podaci karte (vidi scripts/README.md)
```

## Kako provjeriti korak 5

1. `npm test` → svi testovi prolaze.
2. `npm run dev`: odigraj Hrvatsku s 9 točnih → Hrvatska zlatna, traka "★ 3". Osvježi stranicu → stanje isto.
3. Odigraj ponovno s 5 točnih → i dalje 3 zvjezdice (piše "Država zadržava najbolji rezultat"), nema "Novi rekord!".
4. Klik na Brazil → poruka "Zaključano: skupi još 27 ★ za Južnu Ameriku.", kviz se ne otvara.
5. U `content/rules.json` stavi NA i SA na 3 zvjezdice → Amerike se otključaju (obojene, u traci "Još 67 ★ do Azije"). Vrati na 30.
6. U alatima za razvoj (Application > Local Storage) upiši besmislicu u ključ `osvajanje-svijeta:napredak:v1` i osvježi → igra radi, napredak je prazan.
7. ⚙ → "Obriši napredak" → potvrdi → sve se vraća na početak.
8. Prikaz mobitela (375 px): ništa ne izlazi izvan ekrana. `npm run typecheck`, `npm run lint` i `npm run build` prolaze.

## Kako provjeriti korak 4

1. `npm test` → svi testovi prolaze.
2. `npm run dev`, klik na Hrvatsku. Odigraj kviz namjerno s 9 točnih → 3 zvjezdice i "Odlično, država je tvoja!". Zatim "Igraj ponovno" i odigraj s 4 točna → 0 zvjezdica i "Gotovo! Pokušaj ponovno.".
3. "Igraj ponovno" → pitanja i odgovori su drugačijim redom nego prošli put.
4. U `content/rules.json` privremeno promijeni prag za 3 zvjezdice s 90 na 100 i odigraj s 9 točnih → sada 2 zvjezdice. Vrati na 90.
5. "Odustani" usred kviza → pojavi se prozor za potvrdu; "Nastavi kviz" vraća u kviz, "Da, odustani" na kartu.
6. U alatima za razvoj uključi prikaz mobitela (375 px): sve stane, gumbi su veliki i lako se pogode prstom.
7. `npm run typecheck`, `npm run lint` i `npm run build` prolaze.

## Kako provjeriti korak 3

1. `npm run validiraj` → "Sve u redu".
2. Pokvari `content/countries/HR.json` (npr. kod jednog pitanja stavi `"tocan": 7`, obriši `"en"` iz teksta pitanja, ili promijeni `"iso"` u `"XX"`) i pokreni `npm run validiraj`: ispiše datoteku, ID pitanja i što ne valja, i završi s greškom. Vrati ispravno.
3. `npm run dev`: klik na Hrvatsku → "Hrvatska: 10 pitanja"; klik na Italiju → "Uskoro". Prelazak mišem pokazuje hrvatska imena država.
4. `npm run typecheck` i `npm run build` prolaze.

## Kako provjeriti korak 2

1. `npm install`, pa `npm run dev`, i otvori adresu iz terminala. Konzola preglednika mora biti bez grešaka.
2. Kontinenti su obojeni, prelazak mišem pokazuje ime države, kotačić povećava, povlačenje pomiče.
3. Povećaj Europu i klikni Hrvatsku → "Kviz: HR". **Odustani**, pa klikni Francusku → "Kviz: FR" i Norvešku → "Kviz: NO".
4. U alatima za razvoj uključi prikaz mobitela (375 px): ništa ne izlazi izvan ekrana, dva prsta povećavaju, povlačenje karte ne otvara kviz, dodir na državu otvara.
5. `npm run typecheck` i `npm run build` prolaze.
6. (Po želji) skini izvornu datoteku prema `scripts/README.md` i pokreni `npm run karta:pripremi`: FR i NO moraju imati kod, datoteka mora biti manja od 1,5 MB.

## Struktura

```
src/
  App.tsx              navigacija između ekrana (obično stanje, bez routera)
  main.tsx             ulazna točka
  ekrani/              EkranKarta (ploča igre: traka, karta, legenda, postavke), EkranKviz, EkranRezultat; bojeIgre.ts
  komponente/          Zvjezdice, KarticaZnateLiDa, Potvrda (prozor za potvrdu)
  karta/               KartaSvijeta (crta i javlja klik), učitavanje karte, boje kontinenata
  sadrzaj/             zod sheme (shema.ts) i učitavanje sadržaja (ucitaj.ts)
  igra/                logika kviza, zvjezdica i otključavanja (čiste funkcije + testovi *.test.ts), useKviz
  napredak/            spremanje napretka u preglednik (jedino mjesto s localStorage), logika i hook useNapredak
  i18n/hr.ts           svi tekstovi na hrvatskom
  styles/global.css    stil s CSS varijablama, mobile-first
content/               rules.json i countries/*.json (sav sadržaj i pravila, vidi content/README.md)
public/data/           svijet.topo.json, podaci karte (iso, naziv, kontinent po državi)
scripts/               pripremi-kartu.mjs (korak 2), validiraj-sadrzaj.ts (korak 3)
```

Pravila arhitekture: karta samo crta i javlja klik; sadržaj je samo u JSON datotekama; pravila su samo u `content/rules.json`.

## Online verzija (Netlify)

Igra je na https://silly-medovik-04a0cf.netlify.app (Netlify projekat `silly-medovik-04a0cf`, site ID `6eec1cff-f857-4583-afef-e8f8634be8a0`). Netlify sam gradi aplikaciju iz koda prema `netlify.toml`.

**Nakon svake promjene u ovom projektu treba poslati novu verziju:** Netlify konektor, operacija `deploy-site` s gornjim site ID-jem, pa ispisanu `npx @netlify/mcp ...` naredbu pokrenuti iz kopije ove mape bez `node_modules` i `dist`, s `NODE_USE_ENV_PROXY=1` ispred. Zatim provjeriti da link vraća 200.
