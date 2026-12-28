// Uçtan uca testlerin ortak yardımcıları
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { expect } from '@playwright/test'
import QRCode from 'qrcode'

export const TEST_DB = `${process.env.DB_NAME || 'yesiliz'}_e2e`
export const LOG = 'e2e/.sunucu.log'
export const DURUM = 'e2e/.durum.json'
export const YONETICI = 'yonetici@ktu.edu.tr'
export const SIFRE = 'e2e-sifre-123'
export const KAMERA = resolve('e2e/.kamera.y4m')
export const KAMERA_KUTU = { ad: 'Biyoloji Bölümü Üstü Camii', qr: 'e2ekamera234', lat: 40.9953, lon: 39.77085 }

// QR kodunu ortalayan tek kareli gri tonlu Y4M video (Chromium'un sahte kamerası bunu döngüyle oynatır)
export async function kameraDosyasi(yol, metin) {
  const { size, data } = QRCode.create(metin, { errorCorrectionLevel: 'M' }).modules
  const [g, y] = [640, 480]
  const birim = Math.floor((y * 0.8) / (size + 8))
  const [x0, y0] = [Math.floor((g - size * birim) / 2), Math.floor((y - size * birim) / 2)]
  const parlak = Buffer.alloc(g * y, 235)
  for (let r = 0; r < size; r++)
    for (let c = 0; c < size; c++)
      if (data[r * size + c]) for (let dy = 0; dy < birim; dy++) parlak.fill(16, (y0 + r * birim + dy) * g + x0 + c * birim, (y0 + r * birim + dy) * g + x0 + (c + 1) * birim)
  const renk = Buffer.alloc((g / 2) * (y / 2) * 2, 128)
  writeFileSync(yol, Buffer.concat([Buffer.from(`YUV4MPEG2 W${g} H${y} F10:1 Ip A1:1 C420jpeg\nFRAME\n`), parlak, renk]))
}

// Sunucu çıktısına yazılan son giriş kodu (SMTP yokken e-posta yerine)
export async function sonKod(email) {
  for (let i = 0; i < 25; i++) {
    const satirlar = readFileSync(LOG, 'utf8').split('\n').filter((s) => s.startsWith(`[mail] ${email} |`))
    const kod = satirlar.at(-1)?.match(/kodunuz: (\d{6})/)?.[1]
    if (kod) return kod
    await new Promise((t) => setTimeout(t, 200))
  }
  throw new Error(`${email} için giriş kodu bulunamadı`)
}

// Arayüze uğramadan hesap açar ya da varsa kodla girer; oturum anahtarını döner
export async function hesap(request, email) {
  const kod = await request.post('/api/giris/kod', { data: { email, kvkk: true } })
  expect(kod.ok(), await kod.text()).toBeTruthy()
  const r = await request.post('/api/giris/dogrula', { data: { email, kod: await sonKod(email), sifre: SIFRE } })
  expect(r.ok(), await r.text()).toBeTruthy()
  return (await r.json()).token
}

export const yetkili = (token) => ({ headers: { authorization: `Bearer ${token}` } })

// Sayfa açılmadan önce oturumu tarayıcıya yazar
export async function oturumla(page, token) {
  await page.addInitScript((t) => localStorage.setItem('yesiliz_token', t), token)
}

// Harita karoları ve rota servisi dışarıya gitmesin: karolar boş döner, rota sabit bir yanıtla gelir
export async function disariyiKes(page) {
  await page.route(/tile\.openstreetmap\.org|arcgisonline\.com/, (r) => r.fulfill({ status: 204 }))
  await page.route(/routing\.openstreetmap\.de/, (r) => {
    const [bas, hedef] = new URL(r.request().url()).pathname.split('/').at(-1).split(';').map((p) => p.split(',').map(Number))
    r.fulfill({ json: { code: 'Ok', routes: [{ distance: 142, duration: 115, geometry: { coordinates: [bas, [bas[0], hedef[1]], hedef] } }] } })
  })
}
