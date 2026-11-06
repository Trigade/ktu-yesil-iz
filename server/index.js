import { app } from './app.js'
import { dbHazir } from './db.js'

// Önce dinlemeye başla: veritabanına ulaşılamasa bile sunucu ayakta kalsın, hata loglarda görünsün.
// Top-level await yok: Hostinger uygulamayı require() ile yüklüyor olabilir.
const port = Number(process.env.PORT || 3000)
app.listen(port, () => console.log(`KTÜ Yeşil İz: ${port} portunda`))
dbHazir().then(
  () => console.log('Veritabanı hazır.'),
  (err) => console.error('Veritabanına bağlanılamadı:', err.code || '', err.message),
)
