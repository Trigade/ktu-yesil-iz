// Uçtan uca testlerin ortak yardımcıları
import { readFileSync } from 'node:fs'
import { expect } from '@playwright/test'

export const TEST_DB = `${process.env.DB_NAME || 'yesiliz'}_e2e`
export const LOG = 'e2e/.sunucu.log'
export const DURUM = 'e2e/.durum.json'
export const YONETICI = 'yonetici@ktu.edu.tr'
export const SIFRE = 'e2e-sifre-123'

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
