import { Router } from 'express'
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { db } from './db.js'
import { epostaGonder } from './eposta.js'
import { Hata } from './hata.js'
import { SINIR, gorevliMi, ktuEpostasi } from './kurallar.js'

const ozet = (s) => createHash('sha256').update(s).digest('hex')
const OTURUM_GUN = 30
const KOD_DK = 10

// Şifreler scrypt ile tuzlanıp saklanır: "tuz:özet" (hex)
const scryptP = promisify(scrypt)
async function sifreOzeti(sifre) {
  const tuz = randomBytes(16).toString('hex')
  return `${tuz}:${(await scryptP(sifre, tuz, 64)).toString('hex')}`
}
async function sifreDogru(sifre, kayit) {
  const [tuz, ozet_] = String(kayit || ':').split(':')
  const hesap = await scryptP(sifre, tuz || 'yok', 64)
  return !!ozet_ && timingSafeEqual(hesap, Buffer.from(ozet_, 'hex'))
}
const sifreKontrol = (s) => {
  if (typeof s !== 'string' || s.length < 8 || s.length > 200) throw new Hata(400, 'Şifre en az 8 karakter olmalı.')
  return s
}

async function oturumAc(res, kullanici) {
  const token = randomBytes(32).toString('hex')
  await db.query(`INSERT INTO oturumlar (token_hash, kullanici_id, son) VALUES (?, ?, NOW() + INTERVAL ${OTURUM_GUN} DAY)`, [
    ozet(token),
    kullanici.id,
  ])
  await db.query('DELETE FROM oturumlar WHERE son < NOW()')
  res.json({ token, kullanici: { id: kullanici.id, email: kullanici.email, fakulte: kullanici.fakulte, gorevli: gorevliMi(kullanici.email) } })
}

// Her istekte Bearer token varsa kullanıcıyı yükler
export async function oturum(req, _res, next) {
  const token = req.get('authorization')?.match(/^Bearer (\w+)$/)?.[1]
  if (token) {
    const [[k]] = await db.query(
      'SELECT k.id, k.email, k.fakulte FROM oturumlar o JOIN kullanicilar k ON k.id = o.kullanici_id WHERE o.token_hash = ? AND o.son > NOW()',
      [ozet(token)],
    )
    if (k) req.kullanici = { ...k, gorevli: gorevliMi(k.email) }
  }
  next()
}

export function girisGerekli(req, _res, next) {
  if (!req.kullanici) throw new Hata(401, 'Giriş yapmanız gerekiyor.')
  next()
}

export function gorevliGerekli(req, _res, next) {
  if (!req.kullanici?.gorevli) throw new Hata(403, 'Yalnızca görevliler.')
  next()
}

// shortcut: bellekte IP sayacı, sunucu yeniden başlayınca sıfırlanır; çok süreçli çalışırsa veritabanına taşı
const ipSayac = new Map()
function ipSiniri(ip, enFazla = 30, mesaj = 'Çok fazla deneme. Bir saat sonra tekrar deneyin.') {
  const simdi = Date.now()
  const kayit = ipSayac.get(ip)
  if (!kayit || simdi - kayit.bas > 3600 * 1000) return void ipSayac.set(ip, { bas: simdi, n: 1 })
  if (++kayit.n > enFazla) {
    kayit.n-- // reddedilen istek hakkı tüketmesin
    throw new Hata(429, mesaj)
  }
}
const hakGeriVer = (anahtar) => {
  const kayit = ipSayac.get(anahtar)
  if (kayit && kayit.n > 0) kayit.n--
}

export const giris = Router()

giris.post('/api/giris/kod', async (req, res) => {
  const email = ktuEpostasi(req.body?.email)
  if (!email) throw new Hata(400, 'Yalnızca @ogr.ktu.edu.tr veya @ktu.edu.tr adresleriyle giriş yapılabilir.')
  ipSiniri(`kod:${req.ip}`)

  const [[{ n }]] = await db.query('SELECT COUNT(*) n FROM giris_kodlari WHERE email = ? AND created > NOW() - INTERVAL 1 HOUR', [email])
  if (n >= SINIR.kodSaatlik) throw new Hata(429, 'Çok fazla kod istendi. Bir saat sonra tekrar deneyin.')
  const [[var_]] = await db.query('SELECT id FROM kullanicilar WHERE email = ?', [email])
  if (!var_ && req.body.kvkk !== true) throw new Hata(400, 'Devam etmek için aydınlatma metnini onaylayın.')

  const kod = String(randomInt(0, 1e6)).padStart(6, '0')
  await db.query(`INSERT INTO giris_kodlari (email, kod_hash, kvkk, son) VALUES (?, ?, ?, NOW() + INTERVAL ${KOD_DK} MINUTE)`, [
    email,
    ozet(kod),
    req.body.kvkk === true,
  ])
  await epostaGonder(
    email,
    'KTÜ Yeşil İz giriş kodu',
    `Merhaba,\n\nGiriş kodunuz: ${kod}\n\nKod ${KOD_DK} dakika geçerlidir. Bu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz.`,
  )
  res.json({ ok: true })
})

giris.post('/api/giris/dogrula', async (req, res) => {
  const email = ktuEpostasi(req.body?.email)
  const kod = String(req.body?.kod || '').trim()
  const yanlis = new Hata(400, 'Kod hatalı veya süresi dolmuş.')
  if (!email) throw yanlis
  // Şifre koddan önce denetlenir: şifre yazım hatası kod hakkı harcamasın
  const sifre = sifreKontrol(req.body?.sifre)
  ipSiniri(`dogrula:${req.ip}`)

  const [[k]] = await db.query('SELECT * FROM giris_kodlari WHERE email = ? AND son > NOW() ORDER BY id DESC LIMIT 1', [email])
  if (!k) throw yanlis
  // Deneme hakkı karşılaştırmadan önce atomik düşülür: aynı anda gönderilen tahminler sınırı aşamaz
  const [hak] = await db.query('UPDATE giris_kodlari SET deneme = deneme + 1 WHERE id = ? AND deneme < ?', [k.id, SINIR.kodDeneme])
  if (!hak.affectedRows || !timingSafeEqual(Buffer.from(ozet(kod)), Buffer.from(k.kod_hash))) throw yanlis
  await db.query('DELETE FROM giris_kodlari WHERE email = ?', [email])

  // Hesap yalnızca kod doğrulanınca açılır; KVKK onayı ilk kod isteğinde alınmıştı
  if (k.kvkk) await db.query('INSERT IGNORE INTO kullanicilar (email, kvkk_onay) VALUES (?, NOW())', [email])
  const [[kullanici]] = await db.query('SELECT id, email, fakulte FROM kullanicilar WHERE email = ?', [email])
  if (kullanici?.email !== email) throw yanlis

  // İlk kayıtta şifre oluşturulur, "şifremi unuttum"da yenilenir; eski oturumlar kapanır
  await db.query('UPDATE kullanicilar SET sifre_hash = ? WHERE id = ?', [await sifreOzeti(sifre), kullanici.id])
  await db.query('DELETE FROM oturumlar WHERE kullanici_id = ?', [kullanici.id])
  ipSayac.delete(`hesap:${email}`)
  await oturumAc(res, kullanici)
})

giris.post('/api/giris/sifre', async (req, res) => {
  const email = ktuEpostasi(req.body?.email)
  const sifre = String(req.body?.sifre || '')
  const yanlis = new Hata(400, 'E-posta veya şifre hatalı.')
  if (!email || !sifre) throw yanlis
  // Hak, ilk await'ten önce ayrılır (aynı anda gelen denemeler sınırı aşamaz); doğru şifrede geri verilir,
  // böylece yalnızca yanlışlar sayılır. Hesap kilitlense de "Şifremi unuttum" (kodla giriş) açık kalır ve kilidi kaldırır.
  const fazla = 'Çok fazla yanlış deneme. Bir saat sonra tekrar deneyin ya da "Şifremi unuttum" ile kod alın.'
  ipSiniri(`sifre:${req.ip}`, 30, fazla)
  try {
    ipSiniri(`hesap:${email}`, 10, fazla)
  } catch (err) {
    hakGeriVer(`sifre:${req.ip}`)
    throw err
  }

  const [[kullanici]] = await db.query('SELECT id, email, fakulte, sifre_hash FROM kullanicilar WHERE email = ?', [email])
  // hesap yoksa da aynı süre harcanır: hangi e-postanın kayıtlı olduğu anlaşılmasın
  const dogru = await sifreDogru(sifre, kullanici?.sifre_hash)
  if (!dogru || kullanici.email !== email) throw yanlis
  hakGeriVer(`sifre:${req.ip}`)
  hakGeriVer(`hesap:${email}`)
  await oturumAc(res, kullanici)
})

giris.post('/api/cikis', async (req, res) => {
  const token = req.get('authorization')?.match(/^Bearer (\w+)$/)?.[1]
  if (token) await db.query('DELETE FROM oturumlar WHERE token_hash = ?', [ozet(token)])
  res.json({ ok: true })
})
