import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalize, araRehber, mesafe, enYakin, rotaCoz, ROZETLER, KUTU_TURLERI, kutuEmoji, atikSecimi, ekoToplam, ATIKLAR, griBolmeli, qrKodu } from './lib.js'
import { createRequire } from 'node:module'
import { ESLEME, atikBul } from './tarama.js'
import { REHBER_EK } from '../../server/rehber-ek.js'
import { rehberKayitlari } from '../../server/rehber-veri.js'
import { TURLER as SUNUCU_TURLERI } from '../../server/kurallar.js'

test('normalize Türkçe karakterleri ve büyük harfi eşitler', () => {
  assert.equal(normalize('Cips POŞETİ'), 'cips poseti')
  assert.equal(normalize('Iğdır'), 'igdir')
})

test('araRehber eş anlamlılarda da arar', () => {
  const kayitlar = [{ ad: 'Termal fiş', es_anlamlilar: 'market fişi, fatura' }, { ad: 'Pil', es_anlamlilar: '' }]
  assert.deepEqual(araRehber(kayitlar, 'fatura').map((k) => k.ad), ['Termal fiş'])
  assert.deepEqual(araRehber(kayitlar, 'fis').map((k) => k.ad), ['Termal fiş'])
  assert.deepEqual(araRehber(kayitlar, '  '), [])
})

test('araRehber adı aramayla başlayanı öne alır', () => {
  const kayitlar = [{ ad: 'Böcek ilacı', es_anlamlilar: '' }, { ad: 'Ağrı kesici', es_anlamlilar: 'ilaç' }, { ad: 'İlaç kutusu', es_anlamlilar: '' }]
  assert.deepEqual(araRehber(kayitlar, 'ilac').map((k) => k.ad), ['İlaç kutusu', 'Böcek ilacı', 'Ağrı kesici'])
})

test('mesafe: 0.001° enlem ≈ 111 m', () => {
  const m = mesafe({ lat: 41, lon: 39.77 }, { lat: 41.001, lon: 39.77 })
  assert.ok(Math.abs(m - 111) < 1, m)
})

test('enYakin en kısa mesafeli kutuyu seçer', () => {
  const kutular = [{ id: 'uzak', konum: { lat: 41.01, lon: 39.77 } }, { id: 'yakin', konum: { lat: 41.001, lon: 39.77 } }]
  assert.equal(enYakin(kutular, { lat: 41, lon: 39.77 }).kutu.id, 'yakin')
  assert.equal(enYakin([], { lat: 41, lon: 39.77 }), null)
})

test('rozetler puan kayıtlarından hesaplanır', () => {
  const kazanilan = (p) => ROZETLER.filter((r) => r.kazanildi(p)).map((r) => r.ad)
  assert.deepEqual(kazanilan([]), [])
  const ayniKutu = Array.from({ length: 5 }, () => ({ tur: 'qr', kutu: 'a', puan: 5 }))
  assert.deepEqual(kazanilan(ayniKutu), ['İlk Adım']) // aynı kutu 5 kez Kaşif saymaz
  const p = [
    ...['a', 'b', 'c', 'd', 'e'].map((kutu) => ({ tur: 'qr', kutu, puan: 5 })),
    ...Array.from({ length: 3 }, () => ({ tur: 'bildirim', puan: 10 })),
    { tur: 'bilgi', puan: 10 },
    { tur: 'bilgi', puan: 40 },
  ]
  assert.deepEqual(kazanilan(p), ['İlk Adım', 'Kaşif', 'Gözcü', 'Bilge', 'Yeşil 100'])
})

test('kutu türleri sunucuyla aynı', () => {
  assert.deepEqual(KUTU_TURLERI, SUNUCU_TURLERI)
})

test('pin emojisi kutunun cinsine göre', () => {
  assert.equal(kutuEmoji(['pil']), '🔋')
  assert.equal(kutuEmoji(['tekstil']), '👕')
  assert.equal(kutuEmoji(['kagit', 'plastik', 'cam', 'metal']), '🚮')
  assert.equal(kutuEmoji(['kagit', 'plastik', 'cam', 'metal', 'pil', 'e_atik']), '🚛')
  assert.equal(kutuEmoji(['kagit', 'plastik', 'cam', 'metal', 'atik_yag', 'ilac']), '🚛')
  assert.equal(kutuEmoji(['plastik', 'cam', 'metal']), '🥤')
  assert.equal(kutuEmoji(['kagit', 'cam']), '♻️')
})

test('Eko Sayaç: seçim kutuya uygun ve en çok 10 adet', () => {
  assert.deepEqual(atikSecimi(undefined, ['plastik']), [])
  assert.deepEqual(atikSecimi({ pet: 2, kagit: 0 }, ['plastik']), [['pet', 2]])
  assert.equal(atikSecimi({ cam_sise: 1 }, ['plastik']), null)
  assert.equal(atikSecimi({ pet: 6, deterjan: 5 }, ['plastik']), null)
  assert.equal(atikSecimi({ pet: -1 }, ['plastik']), null)
  assert.deepEqual(ekoToplam([['pet', 2], ['karton', 1]]), { su: 12, co2: 0.30000000000000004, adet: 3 })
})

test('Eko Sayaç atıkları geçerli kutu türlerinde', () => {
  for (const a of ATIKLAR) assert.ok(a.tur === 'genel' || KUTU_TURLERI.includes(a.tur), a.id)
  assert.equal(new Set(ATIKLAR.map((a) => a.id)).size, ATIKLAR.length)
})

test('yürüyüş rotası yanıtı haritaya çevrilir', () => {
  const r = rotaCoz({ code: 'Ok', routes: [{ distance: 361.1, duration: 288.7, geometry: { coordinates: [[39.7675, 40.9964], [39.7708, 40.9955]] } }] })
  assert.deepEqual(r.nokta, [[40.9964, 39.7675], [40.9955, 39.7708]], 'GeoJSON [boylam, enlem] → Leaflet [enlem, boylam]')
  assert.equal(r.dk, 5)
  assert.throws(() => rotaCoz({ code: 'NoRoute', routes: [] }), /Rota bulunamadı/)
})

test('mendiller yalnızca gri bölmeli ünitede, tasarrufa eklenmez', () => {
  const uclu = ['kagit', 'plastik', 'cam', 'metal']
  const mobil = [...uclu, 'pil', 'e_atik', 'atik_yag', 'ilac']
  assert.ok(griBolmeli(uclu))
  assert.ok(!griBolmeli(mobil) && !griBolmeli(['kagit']) && !griBolmeli(['plastik', 'cam', 'metal']))
  assert.deepEqual(atikSecimi({ islak_mendil: 2, pet: 1 }, uclu), [['islak_mendil', 2], ['pet', 1]])
  assert.equal(atikSecimi({ kagit_mendil: 1 }, ['kagit']), null, 'mavi kafeste gri bölme yok')
  assert.equal(atikSecimi({ kagit_mendil: 1 }, mobil), null)
  assert.deepEqual(ekoToplam([['islak_mendil', 2], ['pet', 1]]), { su: 3, co2: 0.05, adet: 1 })
})

test('QR etiketinden kutu kodu çıkarılır', () => {
  assert.equal(qrKodu('https://ktuyesiliz.com/?qr=abcd2345efgh'), 'abcd2345efgh')
  assert.equal(qrKodu('http://localhost:3000/?qr=abcd2345efgh&x=1'), 'abcd2345efgh', 'eski adresle basılmış etiket de okunur')
  assert.equal(qrKodu(' abcd2345efgh '), 'abcd2345efgh')
  assert.equal(qrKodu('https://ornek.com/menu'), null)
  assert.equal(qrKodu('https://ktuyesiliz.com/?qr=<script>'), null)
  assert.equal(qrKodu('merhaba'), null)
})

const REHBER = [...rehberKayitlari(), ...rehberKayitlari(REHBER_EK)]

test('fotoğraf eşlemesi: her ad rehberde, her sınıf modelde var ve tek yere bağlı', () => {
  const { IMAGENET_CLASSES } = createRequire(import.meta.url)('@tensorflow-models/mobilenet/dist/imagenet_classes.js')
  const siniflar = new Set(Object.values(IMAGENET_CLASSES).map((c) => c.split(', ')[0].toLowerCase()))
  assert.deepEqual(Object.keys(ESLEME).filter((ad) => !REHBER.some((r) => r.ad === ad)), [])
  const hepsi = Object.values(ESLEME).flat()
  assert.deepEqual(hepsi.filter((s) => !siniflar.has(s)), [])
  assert.equal(new Set(hepsi).size, hepsi.length)
})

test('fotoğraf tahminleri kutu bazında toplanır, zayıf tahmin sonuç vermez', () => {
  const t = (className, probability) => ({ className, probability })
  assert.equal(atikBul([t('beer bottle', 0.2), t('water bottle', 0.18), t('pop bottle, soda bottle', 0.17)], REHBER).ad, 'Su şişesi')
  assert.equal(atikBul([t('water bottle', 0.1), t('tabby, tabby cat', 0.8)], REHBER), null)
  assert.equal(atikBul([t('swimsuit', 0.9)], REHBER), null, 'kelime içinde eşleşme yok')
  assert.equal(atikBul([t('water bottle', 0.9)], []), null, 'rehberden silinen kayıt')
})
