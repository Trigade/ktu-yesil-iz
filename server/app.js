import express from 'express'
import { fileURLToPath } from 'node:url'
import { api } from './api.js'
import { giris, oturum } from './giris.js'

export const app = express()
app.disable('x-powered-by')
app.set('trust proxy', 1) // Hostinger önünde proxy var; IP sınırı gerçek IP'yi görsün
app.use(express.json())
app.use(oturum)
app.use(giris)
app.use(api)
app.use('/api', (_req, res) => res.status(404).json({ message: 'Bulunamadı.' }))
app.use(express.static(fileURLToPath(new URL('../dist', import.meta.url))))

app.use((err, _req, res, _next) => {
  if (err.status && err.status < 500) return res.status(err.status).json({ message: err.message })
  console.error(err)
  res.status(500).json({ message: 'Sunucu hatası, tekrar deneyin.' })
})
