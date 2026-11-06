// Yerel deneme için örnek veri: konumlar uydurmadır. Yayındaki veritabanında çalıştırmayın.
import { randomInt } from 'node:crypto'
import { db, tablolariKur } from './db.js'

await tablolariKur()
const [[{ n }]] = await db.query('SELECT COUNT(*) n FROM kutular')
if (n > 0) {
  console.log('Kutular tablosu boş değil, örnek veri eklenmedi.')
} else {
  const qr = () => Array.from({ length: 12 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[randomInt(32)]).join('')
  const kutular = [
    [40.9953, 39.7745, 'plastik,kagit'],
    [40.9961, 39.7731, 'cam,metal'],
    [40.9944, 39.7758, 'plastik,kagit,metal'],
    [40.9969, 39.7752, 'pil,e_atik'],
    [40.9938, 39.7736, 'kagit'],
    [40.9958, 39.7769, 'plastik,cam'],
    [40.9947, 39.7722, 'pil'],
    [40.9972, 39.7738, 'plastik,kagit,cam,metal'],
  ]
  for (const [i, [lat, lon, turler]] of kutular.entries())
    await db.query('INSERT INTO kutular SET ?', [{ ad: `Örnek Kutu ${i + 1}`, lat, lon, turler, tarif: 'Örnek veri — gerçek konumla değiştirin', qr: qr() }])
  // Sunumdaki örnekler; biyoloji ekibi doğrulayana kadar dogrulandi = 0
  const rehber = [
    ['Karton kahve bardağı', 'kağıt bardak, çay bardağı', 'genel', 'İçindeki polietilen astar nedeniyle kâğıt kutusuna atılamaz.'],
    ['Yağlı pizza kutusu', 'pizza kartonu', 'genel', 'Yağ, kâğıt liflerini bozduğu için geri dönüşümü engeller.'],
    ['Termal fiş', 'fatura, market fişi, pos fişi', 'genel', 'Bisfenol içerdiği için genel atığa atılmalıdır.'],
    ['Pil', 'kalem pil, şarj pili', 'pil', 'Ağır metaller toprağa ve suya karışmaması için pil kutusuna atılmalıdır.'],
  ]
  for (const [ad, es_anlamlilar, kutu, gerekce] of rehber) await db.query('INSERT INTO rehber SET ?', [{ ad, es_anlamlilar, kutu, gerekce }])
  console.log('8 örnek kutu ve 4 rehber kaydı eklendi.')
}
await db.end()
