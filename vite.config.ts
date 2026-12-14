import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base relativa: funciona em https://<usuario>.github.io/<repositorio>/ sem configurar o nome do repo
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1600,
  },
})
