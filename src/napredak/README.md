# napredak/ (korak 5)

Spremanje napretka igrača u preglednik (localStorage), bez računa i servera.

- `tipovi.ts`: oblik zapisa (zod shema, iz nje tipovi `Napredak` i `NapredakDrzave`).
- `spremiste.ts`: **jedino** mjesto koje dira localStorage (ključ `osvajanje-svijeta:napredak:v1`). Pokvaren zapis ili nedostupno spremište nikad ne ruše igru, napredak se samo vrati na početak. Za mobitel (Capacitor) mijenja se samo ova datoteka.
- `logika.ts`: čiste funkcije s testovima: `zabiljeziRezultat` (zvjezdice i najbolji rezultat samo rastu), `ukupnoZvjezdica`.
- `useNapredak.ts`: React hook koji koristi `App.tsx`.
