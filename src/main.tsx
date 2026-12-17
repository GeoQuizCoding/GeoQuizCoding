// Ulazna točka aplikacije: učitava globalni stil i prikazuje App.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.tsx'
import ZastitaOdPada from './komponente/ZastitaOdPada.tsx'
import { slusajNeuhvaceneGreske } from './greske/prijavi.ts'

slusajNeuhvaceneGreske()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Zadnja linija obrane: hvata i greške izvan ekrana (npr. u zaglavlju); nudi ponovno učitavanje. */}
    <ZastitaOdPada>
      <App />
    </ZastitaOdPada>
  </StrictMode>,
)
