# src/adresa

Adresa stranice (dio iza `#`) prati koji je ekran otvoren:

| Adresa | Ekran |
| --- | --- |
| `#/` ili prazno | karta |
| `#/kviz/HR` | kviz za Hrvatsku (može se podijeliti kao poveznica) |
| `#/rezultat/HR` | rezultat; nakon osvježavanja vraća na kartu jer podaci rezultata nisu u adresi |

`adresa.ts` su samo čiste funkcije (čitanje i pisanje adrese) s testovima.
Povijest preglednika (`pushState`, tipka natrag) vodi `App.tsx`.
Zaključani kontinent ostaje zaključan i preko poveznice: takva adresa otvara kartu.
