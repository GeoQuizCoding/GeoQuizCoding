# content/: sadržaj igre

Ovdje je sav sadržaj igre u JSON datotekama. Ovdje nema koda, a u kodu nema pitanja ni brojeva pravila.

- `rules.json`: pravila igre (broj pitanja po kvizu, pragovi zvjezdica, redoslijed i otključavanje kontinenata, jezici).
- `countries/XX.json`: jedna datoteka po državi, ime datoteke je ISO kod države (npr. `HR.json`).

Format je točno opisan zod shemama u `src/sadrzaj/shema.ts`. **Nakon svake promjene pokreni `npm run validiraj`.**

## rules.json

| polje | značenje |
|---|---|
| `pitanjaPoKvizu` | koliko pitanja ima jedan kviz (država s manje pitanja daje upozorenje) |
| `zvjezdice` | `{ broj, minPostotak }` poredano rastuće: npr. 70 % točnih i više daje 2 zvjezdice |
| `kontinenti` | `{ kod, redoslijed, potrebnoZvjezdica, besplatno }`; `potrebnoZvjezdica` je **ukupan** broj skupljenih zvjezdica; kontinent s redoslijedom 1 mora biti besplatan i tražiti 0 |
| `jezici` | zadani jezik (za igrače čiji preglednik nije ni na jednom podržanom jeziku) i podržani jezici (nude se u izborniku jezika) |

Kodovi kontinenata: `EU` Europa, `AS` Azija, `AF` Afrika, `NA` Sjeverna Amerika, `SA` Južna Amerika, `OC` Oceanija, `AN` Antarktika.

## Datoteka države

```json
{
  "iso": "HR",
  "kontinent": "EU",
  "naziv": { "hr": "Hrvatska", "en": "Croatia" },
  "znateLiDa": [{ "hr": "Hum u Istri ...", "en": "Hum in Istria ..." }],
  "pitanja": [ ...pitanja... ]
}
```

Primjer jednog pitanja:

```json
{
  "id": "HR-001",
  "tip": "visestruki",
  "tekst": { "hr": "Koji je glavni grad Hrvatske?", "en": "What is the capital of Croatia?" },
  "odgovori": {
    "hr": ["Zagreb", "Split", "Rijeka", "Osijek"],
    "en": ["Zagreb", "Split", "Rijeka", "Osijek"]
  },
  "tocan": 0,
  "kategorija": "geografija",
  "tezina": 1,
  "izvor": "https://hr.wikipedia.org/wiki/Zagreb"
}
```

- `id`: ISO kod države, crtica i tri znamenke (`HR-001`), jedinstven unutar države.
- `tip`: `visestruki` (točno 4 odgovora) ili `tocno-netocno` (točno 2: `["Točno", "Netočno"]` / `["True", "False"]`).
- `tocan`: indeks točnog odgovora (0 = prvi). Smije uvijek biti prvi jer igra sama miješa odgovore.
- `kategorija`: `hrana`, `glazba`, `povijest`, `znamenitosti`, `obicaji`, `sport`, `priroda` ili `geografija`.
- `tezina`: 1, 2 ili 3. `izvor` (poveznica za provjeru činjenice) nije obavezan.
- Svaki tekst mora imati i `hr` i `en`, a hr i en moraju imati jednak broj odgovora.

## Kako dodati novu državu

1. Nađi ISO kod države (dva slova, npr. Italija `IT`). Mora postojati na karti (`public/data/svijet.topo.json`).
2. Kopiraj `countries/HR.json` u `countries/IT.json` i promijeni `iso`, `kontinent` (isti kao na karti), `naziv`, `znateLiDa` i pitanja (ID-jevi `IT-001`, `IT-002`, ...).
3. Pokreni `npm run validiraj` i ispravi sve greške dok ne piše "Sve u redu".
4. Pokreni `npm run dev`: država se sama pojavi u igri, kod se ne dira.
