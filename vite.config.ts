import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relativne putanje: potrebno da aplikacija radi i unutar mobilnog paketa (Capacitor).
  base: './',
  plugins: [react()],
})
