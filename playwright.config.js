import { existsSync } from 'node:fs'
import { defineConfig } from '@playwright/test'

// Veritabanı bilgileri .env'den (test veritabanının adı ve sunucu bunlardan türetilir)
if (existsSync('.env')) process.loadEnvFile('.env')

// Uçtan uca testler: gerçek tarayıcıda kullanıcı akışları (npm run e2e). Ayrı bir test veritabanı ve sunucu
// e2e/kurulum.js'te kurulur, bitince silinir. Testler aynı veritabanını paylaştığı için sırayla çalışır.
export const PORT = Number(process.env.E2E_PORT || 3100)

export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/kurulum.js',
  globalTeardown: './e2e/kapanis.js',
  workers: 1,
  timeout: 30_000,
  reporter: [['list']],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    // Varsayılan bilgisayardaki Edge; başka makinede E2E_TARAYICI=chromium (npx playwright install chromium)
    ...(process.env.E2E_TARAYICI === 'chromium' ? {} : { channel: process.env.E2E_TARAYICI || 'msedge' }),
    locale: 'tr-TR',
    permissions: ['geolocation'],
    serviceWorkers: 'block',
    screenshot: 'only-on-failure',
  },
})
