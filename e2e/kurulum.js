// Uçtan uca test ortamı: arayüzü derler, boş bir test veritabanı kurar ve sunucuyu ayrı süreçte başlatır.
// E-posta ayarı verilmediği için giriş kodları sunucu çıktısına yazılır; testler kodu oradan okur (e2e/yardim.js).
import { execSync, spawn } from 'node:child_process'
import { openSync, writeFileSync } from 'node:fs'
import mysql from 'mysql2/promise'
import { PORT } from '../playwright.config.js'
import { DURUM, KAMERA, KAMERA_KUTU, LOG, TEST_DB, YONETICI, kameraDosyasi } from './yardim.js'

export default async function kurulum() {
  execSync('npx vite build web', { stdio: 'ignore' })

  const baglanti = {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  }
  const kok = await mysql.createConnection(baglanti)
  await kok.query(`DROP DATABASE IF EXISTS \`${TEST_DB}\``)
  await kok.query(`CREATE DATABASE \`${TEST_DB}\` CHARACTER SET utf8mb4`)
  await kok.end()

  const env = { ...process.env, DB_NAME: TEST_DB, PORT: String(PORT), YONETICILER: YONETICI }
  delete env.GOREVLILER
  delete env.SMTP_HOST
  const sunucu = spawn(process.execPath, ['server/index.js'], { env, stdio: ['ignore', openSync(LOG, 'w'), openSync(LOG, 'a')] })
  writeFileSync(DURUM, JSON.stringify({ pid: sunucu.pid }))

  // Hazır veri (55 kutu, rehber) ilk istekte yüklenir
  for (let i = 0; i < 60; i++) {
    const r = await fetch(`http://127.0.0.1:${PORT}/api/saglik`).catch(() => null)
    if (r?.ok) return kameraHazirla(baglanti)
    await new Promise((t) => setTimeout(t, 500))
  }
  throw new Error(`Test sunucusu açılmadı, ${LOG} dosyasına bakın.`)
}

// Uygulama içi QR tarayıcı testi için: bir kutuya bilinen bir QR kodu verilir ve bu etiketi gösteren sahte kamera
// görüntüsü yazılır (tarayıcı --use-file-for-fake-video-capture ile bu dosyayı kamera sanır)
async function kameraHazirla(baglanti) {
  const db = await mysql.createConnection({ ...baglanti, database: TEST_DB })
  await db.query('UPDATE kutular SET qr = ? WHERE ad = ?', [KAMERA_KUTU.qr, KAMERA_KUTU.ad])
  await db.end()
  await kameraDosyasi(KAMERA, `http://127.0.0.1:${PORT}/?qr=${KAMERA_KUTU.qr}`)
}
