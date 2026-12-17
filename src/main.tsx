// Ulazna točka aplikacije: učitava globalni stil i prikazuje App.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import App from './App.tsx'
import JezikProvider from './i18n/JezikProvider.tsx'
import ZastitaOdPada from './komponente/ZastitaOdPada.tsx'
import { slusajNeuhvaceneGreske } from './greske/prijavi.ts'

slusajNeuhvaceneGreske()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* Jezik je izvan svega ostalog, da i zamjenski ekran greške bude na jeziku igrača. */}
    <JezikProvider>
      {/* Zadnja linija obrane: hvata i greške izvan ekrana (npr. u zaglavlju); nudi ponovno učitavanje. */}
      <ZastitaOdPada>
        <App />
      </ZastitaOdPada>
    </JezikProvider>
  </StrictMode>,
)
