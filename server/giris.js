import { Router } from 'express'
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { db } from './db.js'
import { epostaGonder } from './eposta.js'
import { Hata } from './hata.js'
import { SINIR, epostaKontrol, etkinRol, izinler, kodBeklemeDk, sadeceKtu } from './kurallar.js'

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
  res.json({ token, kullanici: kullaniciJson(kullanici) })
}

const kullaniciJson = (k) => {
  const rol = etkinRol(k.email, k.rol)
  return { id: k.id, email: k.email, fakulte: k.fakulte, rol, izinler: izinler(rol) }
}

// Her istekte Bearer token varsa kullanıcıyı yükler
export async function oturum(req, _res, next) {
  const token = req.get('authorization')?.match(/^Bearer (\w+)$/)?.[1]
  if (token) {
    const [[k]] = await db.query(
      'SELECT k.id, k.email, k.fakulte, k.rol FROM oturumlar o JOIN kullanicilar k ON k.id = o.kullanici_id WHERE o.token_hash = ? AND o.son > NOW()',
      [ozet(token)],
    )
    if (k) req.kullanici = kullaniciJson(k)
  }
  next()
}

export function girisGerekli(req, _res, next) {
  if (!req.kullanici) throw new Hata(401, 'Giriş yapmanız gerekiyor.')
  next()
}

// izin: rehber | bildirim | kutu | rol (server/kurallar.js → IZINLER)
export const izinGerekli = (izin) => (req, _res, next) => {
  if (!req.kullanici?.izinler.includes(izin)) throw new Hata(403, 'Bu işlem için yetkiniz yok.')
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
  const email = epostaKontrol(req.body?.email)
  if (!email)
    throw new Hata(
      400,
      sadeceKtu() ? 'Yalnızca @ogr.ktu.edu.tr veya @ktu.edu.tr adresleriyle giriş yapılabilir.' : 'Geçerli bir e-posta adresi girin (Türkçe karakter olmadan).',
    )
  ipSiniri(`kod:${req.ip}`)
  // aynı e-postaya aynı anda iki istek iki kod göndermesin
  if (gonderiliyor.has(email)) throw new Hata(429, 'Kod gönderiliyor, lütfen bekleyin.', { bekle: 60 })
  gonderiliyor.add(email)
  try {
    res.json(await kodGonder(email, req.body?.kvkk === true))
  } finally {
    gonderiliyor.delete(email)
  }
})

// shortcut: bellekte kilit, tek süreç için yeterli; çok süreçli çalışırsa veritabanı kilidine (GET_LOCK) geç
const gonderiliyor = new Set()
const EPOSTA_GUNLUK = Number(process.env.EPOSTA_GUNLUK || 300)

async function kodGonder(email, kvkk) {
  // Kod doğrulanınca satırlar silinir: bekleme dizisi baştan başlar. 24 saatten eski kodlar temizlenir.
  await db.query('DELETE FROM giris_kodlari WHERE created < NOW() - INTERVAL 1 DAY')
  const [[{ n, gecen }]] = await db.query(
    'SELECT COUNT(*) n, TIMESTAMPDIFF(SECOND, MAX(created), NOW()) gecen FROM giris_kodlari WHERE email = ?',
    [email],
  )
  if (n >= SINIR.kodGunluk) throw new Hata(429, 'Bu adrese son 24 saatte çok fazla kod gönderildi. Yarın tekrar deneyin ya da spam klasörüne bakın.')
  const bekle = kodBeklemeDk(n) * 60 - (gecen ?? 0)
  if (n > 0 && bekle > 0) throw new Hata(429, `Yeni kod için ${Math.ceil(bekle / 60)} dakika bekleyin. Önceki kod spam klasörüne düşmüş olabilir.`, { bekle })

  const [[var_]] = await db.query('SELECT id FROM kullanicilar WHERE email = ?', [email])
  if (!var_ && !kvkk) throw new Hata(400, 'Devam etmek için aydınlatma metnini onaylayın.')

  // Site geneli günlük sınır: sayaç önce artırılır, sınır aşıldıysa e-posta gönderilmez
  const gun = new Date(Date.now() + 3 * 3600 * 1000).toISOString().slice(0, 10)
  // Yeni kayıtlar kotanın en çok %70'ini kullanır: uydurma adreslerle yapılan istekler kayıtlı kullanıcıların şifre yenilemesini kapatamasın.
  // Sayaç yalnızca sınırın altındayken artar (atomik); reddedilen istek kotadan yemez.
  await db.query('INSERT IGNORE INTO eposta_sayaci (gun, n) VALUES (?, 0)', [gun])
  const [hak] = await db.query('UPDATE eposta_sayaci SET n = n + 1 WHERE gun = ? AND n < ?', [gun, var_ ? EPOSTA_GUNLUK : Math.floor(EPOSTA_GUNLUK * 0.7)])
  if (!hak.affectedRows) throw new Hata(429, 'Bugünlük e-posta gönderim sınırına ulaşıldı. Lütfen yarın tekrar deneyin.')

  const kod = String(randomInt(0, 1e6)).padStart(6, '0')
  await db.query(`INSERT INTO giris_kodlari (email, kod_hash, kvkk, son) VALUES (?, ?, ?, NOW() + INTERVAL ${KOD_DK} MINUTE)`, [
    email,
    ozet(kod),
    kvkk,
  ])
  await epostaGonder(
    email,
    'KTÜ Yeşil İz giriş kodu',
    `Merhaba,\n\nGiriş kodunuz: ${kod}\n\nKod ${KOD_DK} dakika geçerlidir. Bu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz.`,
  )
  // istemci "tekrar gönder" butonunu bu kadar saniye kilitler
  return { ok: true, bekle: kodBeklemeDk(n + 1) * 60 }
}

giris.post('/api/giris/dogrula', async (req, res) => {
  const email = epostaKontrol(req.body?.email)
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
  const email = epostaKontrol(req.body?.email)
  const sifre = String(req.body?.sifre || '')
  const yanlis = new Hata(400, 'E-posta veya şifre hatalı.')
  if (!email || !sifre) throw yanlis
  // Hak, ilk await'ten önce ayrılır (aynı anda gelen denemeler sınırı aşamaz). Hesap hakkı doğru şifrede geri verilir,
  // böylece hesapta yalnızca yanlışlar sayılır; IP hakkı geri verilmez (saldırgan kendi hesabıyla girip sayacı sıfırlayamasın).
  // IP sınırı geniş: kampüs Wi-Fi'ında çok öğrenci aynı IP'den çıkar. Hesap kilitlense de "Şifremi unuttum" açık kalır ve kilidi kaldırır.
  const fazla = 'Çok fazla yanlış deneme. Bir saat sonra tekrar deneyin ya da "Şifremi unuttum" ile kod alın.'
  ipSiniri(`sifre:${req.ip}`, 100, fazla)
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
  hakGeriVer(`hesap:${email}`)
  await oturumAc(res, kullanici)
})

giris.post('/api/cikis', async (req, res) => {
  const token = req.get('authorization')?.match(/^Bearer (\w+)$/)?.[1]
  if (token) await db.query('DELETE FROM oturumlar WHERE token_hash = ?', [ozet(token)])
  res.json({ ok: true })
})
