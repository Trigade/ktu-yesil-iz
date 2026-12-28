import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { Router } from 'express'
import multer from 'multer'
import { atikSecimi, ekoToplam, mesafe } from '../web/src/lib.js'
import { db, kullaniciIslemi, yeniQr } from './db.js'
import { girisGerekli, izinGerekli } from './giris.js'
import { atikTani, gorselAcik } from './gorsel.js'
import { Hata } from './hata.js'
import { BILGI_SORULARI } from './quiz-sorulari.js'
import { FAKULTELER, PUAN, SINIR, SORUNLAR, TURLER, VERILEBILIR, epostaKontrol, etkinRol, trAyBasi, trGunBasi, trHaftaBasi, yoneticiMi } from './kurallar.js'

export const api = Router()

const kutuJson = (k) => ({ id: k.id, ad: k.ad, konum: { lat: k.lat, lon: k.lon }, turler: k.turler.split(','), tarif: k.tarif })
const metin = (v, enFazla) => (typeof v === 'string' && v.trim().length <= enFazla ? v.trim() : null)

// --- Herkese açık ---

api.get('/api/kutular', async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM kutular WHERE pasif = 0')
  res.json(rows.map(kutuJson))
})

api.get('/api/rehber', async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM rehber ORDER BY ad')
  res.json(rows.map((r) => ({ ...r, dogrulandi: !!r.dogrulandi })))
})

// Fakülte ligi: Türkiye ayına göre, yalnızca fakülte toplamları
api.get('/api/lig', async (_req, res) => {
  const [rows] = await db.query(
    `SELECT k.fakulte AS id, CAST(SUM(p.puan) AS SIGNED) AS puan, COUNT(DISTINCT k.id) AS kisi
     FROM puanlar p JOIN kullanicilar k ON k.id = p.kullanici_id
     WHERE k.fakulte != '' AND p.created >= ? GROUP BY k.fakulte ORDER BY puan DESC`,
    [trAyBasi()],
  )
  res.json(rows)
})

// --- Kullanıcı ---

api.get('/api/ben', girisGerekli, async (req, res) => {
  const [puanlar] = await db.query('SELECT tur, puan, kutu_id AS kutu, created FROM puanlar WHERE kullanici_id = ? ORDER BY id DESC', [
    req.kullanici.id,
  ])
  const ay = trAyBasi()
  const [[{ created }]] = await db.query('SELECT created FROM kullanicilar WHERE id = ?', [req.kullanici.id])
  res.json({
    kullanici: { ...req.kullanici, uyelik: created },
    puanlar,
    buAy: puanlar.filter((p) => p.created >= ay).reduce((t, p) => t + p.puan, 0),
  })
})

// Kullanıcının kendi bildirimleri ve durumları (fotoğrafın kendisi dönmez, yalnızca var/yok)
api.get('/api/ben/bildirimler', girisGerekli, async (req, res) => {
  const [rows] = await db.query(
    `SELECT b.id, b.tur, b.aciklama, b.durum, b.created, b.foto IS NOT NULL AS foto, k.ad AS kutu
     FROM bildirimler b JOIN kutular k ON k.id = b.kutu_id
     WHERE b.kullanici_id = ? ORDER BY b.id DESC LIMIT 100`,
    [req.kullanici.id],
  )
  res.json(rows.map((r) => ({ ...r, foto: !!r.foto })))
})

// Fakülte bir kez seçilir (lig için fakülte değiştirip puan taşımayı önler)
api.patch('/api/ben', girisGerekli, async (req, res) => {
  if (!FAKULTELER.includes(req.body?.fakulte)) throw new Hata(400, 'Geçersiz fakülte.')
  const [r] = await db.query("UPDATE kullanicilar SET fakulte = ? WHERE id = ? AND fakulte = ''", [req.body.fakulte, req.kullanici.id])
  if (!r.affectedRows) throw new Hata(400, 'Fakülte daha önce seçilmiş.')
  res.json({ ...req.kullanici, fakulte: req.body.fakulte })
})

// KVKK silme hakkı: hesap, bildirimler, puanlar ve oturumlar birlikte silinir
api.delete('/api/ben', girisGerekli, async (req, res) => {
  await db.query('DELETE FROM kullanicilar WHERE id = ?', [req.kullanici.id])
  res.json({ ok: true })
})

// --- Bildirimler ---

const yukle = multer({
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, f, cb) => cb(null, ['image/jpeg', 'image/png', 'image/webp'].includes(f.mimetype)),
})

// --- Fotoğrafla atık tanıma: fotoğraf kaydedilmez, yalnızca günlük sayaç tutulur ---

api.get('/api/gorsel', (_req, res) => res.json({ acik: gorselAcik() }))

// Sayaç yalnızca sınırın altındayken artar (atomik): aynı anda gelen istekler sınırı aşamaz
async function gorselHakki(gun, kullaniciId, enFazla) {
  await db.query('INSERT IGNORE INTO gorsel_sayaci (gun, kullanici_id) VALUES (?, ?)', [gun, kullaniciId])
  const [r] = await db.query('UPDATE gorsel_sayaci SET n = n + 1 WHERE gun = ? AND kullanici_id = ? AND n < ?', [gun, kullaniciId, enFazla])
  return r.affectedRows > 0
}

api.post('/api/gorsel', girisGerekli, yukle.single('foto'), async (req, res) => {
  if (!gorselAcik()) throw new Hata(404, 'Fotoğrafla tanıma şu an kapalı.')
  if (!req.file) throw new Hata(400, 'Fotoğraf seçin (JPEG, PNG veya WebP).')
  // Türkiye saatiyle bugünün tarihi (trGunBasi UTC anı döndürür)
  const gun = new Date(trGunBasi().getTime() + 3 * 3600 * 1000).toISOString().slice(0, 10)
  await db.query('DELETE FROM gorsel_sayaci WHERE gun < ?', [gun])
  if (!(await gorselHakki(gun, req.kullanici.id, SINIR.gorselGunluk)))
    throw new Hata(429, `Bugünkü fotoğrafla sorma hakkınız doldu (${SINIR.gorselGunluk}). Atık Rehberi'nde adıyla arayabilirsiniz.`)
  if (!(await gorselHakki(gun, 0, Number(process.env.GORSEL_GUNLUK || 100))))
    throw new Hata(429, "Fotoğrafla tanıma bugünlük doldu. Atık Rehberi'nde adıyla arayabilirsiniz.")
  const sonuc = await atikTani(req.file.buffer, req.file.mimetype)
  if (!sonuc) {
    // kullanıcının hakkı geri verilir; site toplamı maliyet için sayılmaya devam eder
    await db.query('UPDATE gorsel_sayaci SET n = n - 1 WHERE gun = ? AND kullanici_id = ? AND n > 0', [gun, req.kullanici.id])
    throw new Hata(422, 'Fotoğraf şu an tanınamadı. Biraz sonra tekrar deneyin ya da adıyla arayın.')
  }
  res.json(sonuc)
})

// Fotoğraflar 30 gün sonra silinir; zamanlayıcı yerine bildirim işlemlerinde çalışır (paylaşımlı hosting'de arka plan işi yok)
const eskiFotolariSil = () =>
  db.query('UPDATE bildirimler SET foto = NULL, foto_tip = NULL WHERE foto IS NOT NULL AND created < NOW() - INTERVAL 30 DAY')

api.post('/api/bildirimler', girisGerekli, yukle.single('foto'), async (req, res) => {
  const kutuId = Number(req.body?.kutu)
  const tur = req.body?.tur
  const aciklama = metin(req.body?.aciklama ?? '', 300)
  if (!SORUNLAR.includes(tur) || aciklama === null) throw new Hata(400, 'Bildirim bilgileri geçersiz.')
  const [[kutu]] = await db.query('SELECT id FROM kutular WHERE id = ? AND pasif = 0', [kutuId])
  if (!kutu) throw new Hata(400, 'Kutu bulunamadı.')

  await kullaniciIslemi(req.kullanici.id, async (c) => {
    const [[{ n }]] = await c.query('SELECT COUNT(*) n FROM bildirimler WHERE kullanici_id = ? AND created > NOW() - INTERVAL 1 DAY', [
      req.kullanici.id,
    ])
    if (n >= SINIR.bildirimGunluk) throw new Hata(429, 'Günlük bildirim sınırına ulaştınız.')
    const [[bekleyen]] = await c.query("SELECT id FROM bildirimler WHERE kutu_id = ? AND tur = ? AND durum = '' LIMIT 1", [kutuId, tur])
    if (bekleyen) throw new Hata(400, 'Bu kutu için aynı konuda bekleyen bir bildirim zaten var.')
    await c.query('INSERT INTO bildirimler (kutu_id, kullanici_id, tur, aciklama, foto, foto_tip) VALUES (?, ?, ?, ?, ?, ?)', [
      kutuId,
      req.kullanici.id,
      tur,
      aciklama,
      req.file?.buffer ?? null,
      req.file?.mimetype ?? null,
    ])
  })
  await eskiFotolariSil()
  res.json({ ok: true })
})

api.get('/api/bildirimler', izinGerekli('bildirim'), async (req, res) => {
  await eskiFotolariSil()
  const [rows] = await db.query(
    `SELECT b.id, b.tur, b.aciklama, b.durum, b.created, b.foto IS NOT NULL AS foto,
       k.id AS kutu_id, k.ad, k.lat, k.lon, k.turler, k.tarif, k.pasif
     FROM bildirimler b JOIN kutular k ON k.id = b.kutu_id
     WHERE b.durum = ? ORDER BY b.id DESC LIMIT 50`,
    [String(req.query.durum ?? '')],
  )
  res.json(
    rows.map((r) => ({
      id: r.id,
      tur: r.tur,
      aciklama: r.aciklama,
      durum: r.durum,
      created: r.created,
      foto: !!r.foto,
      kutu: r.pasif ? null : kutuJson({ ...r, id: r.kutu_id }),
    })),
  )
})

// Fotoğrafta kişiler görünebilir: yalnızca görevli görür
api.get('/api/bildirimler/:id/foto', izinGerekli('bildirim'), async (req, res) => {
  const [[b]] = await db.query('SELECT foto, foto_tip FROM bildirimler WHERE id = ? AND foto IS NOT NULL', [Number(req.params.id)])
  if (!b) throw new Hata(404, 'Fotoğraf yok.')
  res.set('Cache-Control', 'private, no-store').type(b.foto_tip).send(b.foto)
})

api.patch('/api/bildirimler/:id', izinGerekli('bildirim'), async (req, res) => {
  const durum = req.body?.durum
  if (!['onaylandi', 'reddedildi'].includes(durum)) throw new Hata(400, 'Geçersiz durum.')
  const id = Number(req.params.id)
  // kendi bildirimine karar veremez: görevli kendine puan yazmasın
  const [r] = await db.query('UPDATE bildirimler SET durum = ? WHERE id = ? AND kullanici_id <> ?', [durum, id, req.kullanici.id])
  if (!r.affectedRows) {
    const [[b]] = await db.query('SELECT id FROM bildirimler WHERE id = ?', [id])
    throw b ? new Hata(403, 'Kendi bildiriminize karar veremezsiniz.') : new Hata(404, 'Bildirim bulunamadı.')
  }
  // bildirim_id UNIQUE: aynı bildirim ikinci kez onaylansa da tek puan
  if (durum === 'onaylandi')
    await db.query("INSERT IGNORE INTO puanlar (kullanici_id, tur, puan, kutu_id, bildirim_id) SELECT kullanici_id, 'bildirim', ?, kutu_id, id FROM bildirimler WHERE id = ?", [
      PUAN.bildirim,
      id,
    ])
  res.json({ ok: true })
})

// --- QR check-in: kutuya ≤50 m, aynı kutudan günde 1, günde en çok 3 kutu ---
// Konum yalnızca bu kontrolde kullanılır, hiçbir yere kaydedilmez.

// QR'ı okutan kişi kutunun adını ve türlerini görür (Eko Sayaç için ne attığını seçebilsin)
api.get('/api/qr/:kod', girisGerekli, async (req, res) => {
  const [[kutu]] = await db.query('SELECT ad, turler FROM kutular WHERE qr = ? AND pasif = 0', [req.params.kod])
  if (!kutu) throw new Hata(404, 'Bu QR kodu tanınmadı.')
  res.json({ ad: kutu.ad, turler: kutu.turler.split(',') })
})

api.post('/api/qr', girisGerekli, async (req, res) => {
  const { kod, lat, lon, dogruluk } = req.body ?? {}
  if (typeof kod !== 'string' || !Number.isFinite(lat) || !Number.isFinite(lon)) throw new Hata(400, 'Eksik bilgi.')
  if (!(dogruluk <= SINIR.qrDogruluk)) throw new Hata(400, 'Konum hassasiyeti düşük, açık alanda tekrar deneyin.')
  const [[kutu]] = await db.query('SELECT id, ad, lat, lon, turler FROM kutular WHERE qr = ? AND pasif = 0', [kod])
  if (!kutu) throw new Hata(404, 'Bu QR kodu tanınmadı.')
  const atiklar = atikSecimi(req.body.atiklar, kutu.turler.split(','))
  if (!atiklar) throw new Hata(400, 'Seçilen atıklar bu kutuya uygun değil (en çok 10 adet).')
  const m = mesafe({ lat, lon }, kutu)
  if (m > SINIR.qrMetre) throw new Hata(400, `Kutuya yeterince yakın değilsiniz (~${Math.round(m)} m). Kutunun yanında tekrar deneyin.`)

  const bugun = await kullaniciIslemi(req.kullanici.id, async (c) => {
    const [kayitlar] = await c.query("SELECT kutu_id FROM puanlar WHERE kullanici_id = ? AND tur = 'qr' AND created >= ?", [
      req.kullanici.id,
      trGunBasi(),
    ])
    if (kayitlar.some((r) => r.kutu_id === kutu.id)) throw new Hata(400, 'Bu kutudan bugün zaten puan aldınız.')
    if (kayitlar.length >= SINIR.qrGunluk) throw new Hata(429, `Bugünkü QR puanı sınırına ulaştınız (${SINIR.qrGunluk} kutu).`)
    await c.query("INSERT INTO puanlar (kullanici_id, tur, puan, kutu_id) VALUES (?, 'qr', ?, ?)", [req.kullanici.id, PUAN.qr, kutu.id])
    if (atiklar.length)
      await c.query('INSERT INTO atiklar (kullanici_id, kutu_id, atik, adet) VALUES ?', [
        atiklar.map(([atik, adet]) => [req.kullanici.id, kutu.id, atik, adet]),
      ])
    return kayitlar.length + 1
  })
  res.json({ puan: PUAN.qr, kutu: kutu.ad, bugun, eko: ekoToplam(atiklar) })
})

// Eko Sayaç: kampüs toplamı herkese, kişisel toplam giriş yapana
api.get('/api/eko', async (req, res) => {
  const topla = async (kosul, deger) => {
    const [rows] = await db.query(`SELECT atik, SUM(adet) n FROM atiklar ${kosul} GROUP BY atik`, deger)
    return ekoToplam(rows.map((r) => [r.atik, Number(r.n)]))
  }
  res.json({
    kampus: await topla('', []),
    ben: req.kullanici ? await topla('WHERE kullanici_id = ?', [req.kullanici.id]) : null,
  })
})

// --- Haftalık bilgi yarışması: doğrulanmış rehberden 3 "hangi kutuya" sorusu + 2 bilgi sorusu (server/quiz-sorulari.js) ---
// Bilgi sorularının kimliği "b" + sırasıdır; cevap seçeneğin sırasıdır (metin olarak)
const REHBER_SORU = 3
const BILGI_SORU = 2

// Her öğrenciye haftada tek soru seti: set kullanıcı + haftadan türetilir (yeniden açınca aynı sorular, set değiştirip
// bildiği soruları bekleyemez) ve imzalanır (gönderirken kendi seçtiği soruları koyamaz).
// shortcut: anahtar her açılışta yenilenir; sunucu yeniden başlarsa set değişir ve açık yarışma geçersiz olur, kullanıcı yeniden başlatır
const QUIZ_ANAHTAR = randomBytes(32)
const quizHmac = (...parcalar) => createHmac('sha256', QUIZ_ANAHTAR).update(parcalar.join('|')).digest()
const quizImza = (kullaniciId, idler) => quizHmac(kullaniciId, trHaftaBasi().toISOString(), idler.map(String).sort().join(',')).toString('hex')

api.get('/api/quiz', girisGerekli, async (req, res) => {
  const hafta = trHaftaBasi().toISOString()
  const tohum = quizHmac(req.kullanici.id, hafta).readUInt32BE(0)
  // RAND(tohum) aynı tohumla aynı sırayı verir
  const [rows] = await db.query('SELECT id, ad FROM rehber WHERE dogrulandi = 1 ORDER BY RAND(?), id LIMIT ?', [tohum, REHBER_SORU])
  const bilgi = BILGI_SORULARI.map((s, i) => ({ id: `b${i}`, soru: s.soru, secenekler: s.secenekler, sira: quizHmac(req.kullanici.id, hafta, i).readUInt32BE(0) }))
    .sort((a, b) => a.sira - b.sira)
    .slice(0, BILGI_SORU)
    .map(({ id, soru, secenekler }) => ({ id, soru, secenekler }))
  const sorular = [...rows, ...bilgi]
  res.json({ sorular, imza: quizImza(req.kullanici.id, sorular.map((s) => s.id)) })
})

api.post('/api/quiz', girisGerekli, async (req, res) => {
  const cevaplar = req.body?.cevaplar ?? {}
  const anahtarlar = Object.keys(cevaplar)
  const imza = Buffer.from(String(req.body?.imza ?? ''), 'hex')
  const beklenen = Buffer.from(quizImza(req.kullanici.id, anahtarlar), 'hex')
  if (imza.length !== beklenen.length || !timingSafeEqual(imza, beklenen)) throw new Hata(400, 'Sorular geçersiz, yarışmayı yeniden başlatın.')
  const bilgiIdler = anahtarlar.filter((a) => /^b\d+$/.test(a) && BILGI_SORULARI[a.slice(1)])
  const idler = anahtarlar.filter((a) => /^\d+$/.test(a)).map(Number)
  const [[{ n }]] = await db.query('SELECT COUNT(*) n FROM rehber WHERE dogrulandi = 1')
  const soruSayisi = Math.min(REHBER_SORU, n)
  const [sorular] = idler.length
    ? await db.query('SELECT id, kutu FROM rehber WHERE dogrulandi = 1 AND id IN (?)', [idler])
    : [[]]
  if (
    idler.length !== soruSayisi ||
    sorular.length !== soruSayisi ||
    bilgiIdler.length !== BILGI_SORU ||
    anahtarlar.length !== soruSayisi + BILGI_SORU
  )
    throw new Hata(400, 'Sorular geçersiz, yarışmayı yeniden başlatın.')

  const bilgi = bilgiIdler.map((id) => ({ id, ...BILGI_SORULARI[id.slice(1)] }))
  const dogrular = Object.fromEntries([...sorular.map((s) => [s.id, s.kutu]), ...bilgi.map((s) => [s.id, String(s.dogru)])])
  const aciklamalar = Object.fromEntries(bilgi.map((s) => [s.id, s.aciklama]))
  const dogru = Object.entries(dogrular).filter(([id, d]) => cevaplar[id] === d).length
  const tekrar = await kullaniciIslemi(req.kullanici.id, async (c) => {
    const [[once]] = await c.query("SELECT id FROM puanlar WHERE kullanici_id = ? AND tur = 'bilgi' AND created >= ? LIMIT 1", [
      req.kullanici.id,
      trHaftaBasi(),
    ])
    if (!once) await c.query("INSERT INTO puanlar (kullanici_id, tur, puan) VALUES (?, 'bilgi', ?)", [req.kullanici.id, dogru * PUAN.bilgiDogru])
    return !!once
  })
  res.json({ dogru, puan: tekrar ? 0 : dogru * PUAN.bilgiDogru, dogrular, aciklamalar, tekrar })
})

// --- Yönetim (görevli): kutular ve rehber ---

function kutuGirdisi(b) {
  const ad = metin(b?.ad, 120)
  const tarif = metin(b?.tarif ?? '', 500)
  const lat = Number(b?.lat)
  const lon = Number(b?.lon)
  const turler = Array.isArray(b?.turler) ? b.turler.filter((t) => TURLER.includes(t)) : []
  if (!ad || tarif === null || !(Math.abs(lat) <= 90) || !(Math.abs(lon) <= 180) || !turler.length || turler.length !== b.turler.length)
    throw new Hata(400, 'Kutu bilgileri geçersiz: ad, konum ve en az bir tür gerekli.')
  return { ad, tarif, lat, lon, turler: turler.join(','), pasif: b.pasif ? 1 : 0 }
}

function rehberGirdisi(b) {
  const r = {
    ad: metin(b?.ad, 120),
    es_anlamlilar: metin(b?.es_anlamlilar ?? '', 500),
    gerekce: metin(b?.gerekce ?? '', 1000),
    kaynak: metin(b?.kaynak ?? '', 500),
    kutu: [...TURLER, 'genel', 'ozel'].includes(b?.kutu) ? b.kutu : null,
    dogrulandi: b?.dogrulandi ? 1 : 0,
  }
  if (Object.values(r).some((v) => v === null) || !r.ad) throw new Hata(400, 'Rehber bilgileri geçersiz: ad ve kutu gerekli.')
  return r
}

api.get('/api/yonetim/kutular', izinGerekli('kutu'), async (_req, res) => {
  const [rows] = await db.query('SELECT * FROM kutular ORDER BY ad')
  res.json(rows.map((k) => ({ ...kutuJson(k), pasif: !!k.pasif, qr: k.qr })))
})

api.post('/api/yonetim/kutular', izinGerekli('kutu'), async (req, res) => {
  const k = kutuGirdisi(req.body)
  const [r] = await db.query('INSERT INTO kutular SET ?', [{ ...k, qr: yeniQr() }])
  res.json({ id: r.insertId })
})

// yeniQr: etiket sökülüp taşındıysa eski kodu geçersiz kılar (etiket yeniden basılmalı)
api.patch('/api/yonetim/kutular/:id', izinGerekli('kutu'), async (req, res) => {
  const k = kutuGirdisi(req.body)
  if (req.body.yeniQr) k.qr = yeniQr()
  const [r] = await db.query('UPDATE kutular SET ? WHERE id = ?', [k, Number(req.params.id)])
  if (!r.affectedRows) throw new Hata(404, 'Kutu bulunamadı.')
  res.json({ ok: true })
})

api.post('/api/yonetim/rehber', izinGerekli('rehber'), async (req, res) => {
  const [r] = await db.query('INSERT INTO rehber SET ?', [rehberGirdisi(req.body)])
  res.json({ id: r.insertId })
})

api.patch('/api/yonetim/rehber/:id', izinGerekli('rehber'), async (req, res) => {
  const [r] = await db.query('UPDATE rehber SET ? WHERE id = ?', [rehberGirdisi(req.body), Number(req.params.id)])
  if (!r.affectedRows) throw new Hata(404, 'Kayıt bulunamadı.')
  res.json({ ok: true })
})

api.delete('/api/yonetim/rehber/:id', izinGerekli('rehber'), async (req, res) => {
  await db.query('DELETE FROM rehber WHERE id = ?', [Number(req.params.id)])
  res.json({ ok: true })
})

// --- Roller (yalnızca yönetici) ---

api.get('/api/yonetim/roller', izinGerekli('rol'), async (_req, res) => {
  const [rows] = await db.query("SELECT id, email, rol FROM kullanicilar WHERE rol <> 'ogrenci' ORDER BY email")
  const [kayitlar] = await db.query(
    `SELECT h.email hedef, v.email veren, r.eski, r.yeni, r.created FROM rol_kayitlari r
     JOIN kullanicilar h ON h.id = r.hedef_id LEFT JOIN kullanicilar v ON v.id = r.veren_id ORDER BY r.id DESC LIMIT 30`,
  )
  res.json({ kullanicilar: rows.map((k) => ({ email: k.email, rol: etkinRol(k.email, k.rol), sabit: yoneticiMi(k.email) })), kayitlar })
})

// Rol yalnızca kayıtlı kullanıcıya verilir; sabit yöneticiler ve kendi rolü panelden değişmez
api.put('/api/yonetim/roller', izinGerekli('rol'), async (req, res) => {
  const email = epostaKontrol(req.body?.email, false)
  const rol = req.body?.rol
  if (!email || !VERILEBILIR.includes(rol)) throw new Hata(400, 'Geçersiz e-posta veya rol.')
  if (yoneticiMi(email)) throw new Hata(400, "Sabit yöneticinin rolü yalnızca Hostinger'daki ortam değişkeninden değişir.")
  const [[k]] = await db.query('SELECT id, rol FROM kullanicilar WHERE email = ?', [email])
  if (!k) throw new Hata(404, 'Bu e-postayla kayıtlı kullanıcı yok. Kişi önce uygulamaya bir kez giriş yapmalı.')
  if (k.rol !== rol) {
    await db.query('UPDATE kullanicilar SET rol = ? WHERE id = ?', [rol, k.id])
    await db.query('INSERT INTO rol_kayitlari (hedef_id, veren_id, eski, yeni) VALUES (?, ?, ?, ?)', [k.id, req.kullanici.id, k.rol, rol])
  }
  res.json({ email, rol })
})
