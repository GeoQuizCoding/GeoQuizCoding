# komponente/

Mali dijelovi sučelja koje koriste ekrani: `Zvjezdice` (0-3 zvjezdice s animacijom), `KarticaZnateLiDa` (jedna nasumična činjenica o državi) i `Potvrda` (prozor za potvrdu unutar aplikacije, umjesto `window.confirm`).

`ZastitaOdPada` hvata greške pri crtanju (React "error boundary") i umjesto bijele stranice prikaže poruku s gumbom natrag na kartu. Koristi se oko ekrana u `App.tsx` i oko cijele aplikacije u `main.tsx`.
