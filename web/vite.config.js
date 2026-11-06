import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Geliştirmede API isteklerini Express sunucusuna yönlendir
  server: { proxy: { '/api': 'http://127.0.0.1:3000' } },
  // Express bu klasörü sunar
  build: { outDir: '../dist', emptyOutDir: true },
})
