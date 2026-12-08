import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { rutaProduccion } from './ruta-produccion.js'

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'serve' && !isPreview ? '/' : rutaProduccion,
  appType: 'mpa',
  plugins: [react()],
  optimizeDeps: { exclude: ['msw/browser'] },
}))
