import express from 'express'
import { fileURLToPath } from 'node:url'
import { api } from './api.js'
import { dbHazir } from './db.js'
import { giris, oturum } from './giris.js'

export const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1) // Hostinger önünde proxy var; IP sınırı gerçek IP'yi görsün
app.use(express.json())
// Durum kontrolü: veritabanı bağlantısı çalışıyor mu (hata ayrıntısı yalnızca loglarda)
app.get('/api/saglik', async (_req, res) => {
  try {
    await dbHazir()
    res.json({ db: true })
  } catch (err) {
    console.error('Sağlık kontrolü:', err.code || '', err.message)
    res.status(503).json({ db: false })
  }
})
app.use('/api', async (_req, _res, next) => {
  await dbHazir()
  next()
})
app.use(oturum)
app.use(giris)
app.use(api)
app.use('/api', (_req, res) => res.status(404).json({ message: 'Bulunamadı.' }))
app.use(express.static(fileURLToPath(new URL('../dist', import.meta.url))))

app.use((err, _req, res, _next) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message, ...err.ek })
  console.error(err)
  res.status(500).json({ message: 'Sunucu hatası, tekrar deneyin.' })
})
