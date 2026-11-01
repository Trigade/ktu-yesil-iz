import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  // Geliştirmede API isteklerini PocketBase'e yönlendir
  server: { proxy: { '/api': 'http://127.0.0.1:8090' } },
  // Build çıktısını PocketBase sunsun: tek port, tek ngrok tüneli
  build: { outDir: '../backend/pb_public', emptyOutDir: true },
})
