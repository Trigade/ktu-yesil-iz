import { randomInt } from 'node:crypto'
import mysql from 'mysql2/promise'
import { REHBER_EK } from './rehber-ek.js'
import { rehberKayitlari } from './rehber-veri.js'
import GERCEK_KUTULAR from './gercek-kutular.json' with { type: 'json' }

export const db = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  charset: 'utf8mb4',
  // Tüm tarihler UTC; Türkiye günü/haftası kurallar.js'te hesaplanır
  timezone: 'Z',
  connectionLimit: 5,
})
db.pool.on('connection', (c) => c.query("SET time_zone = '+00:00'"))

// Uygulama açılırken eksik tabloları oluşturur. Var olan tabloya dokunmaz;
// sütun değişikliği gerekirse ayrı bir ALTER yazılmalı.
const TABLOLAR = [
  `CREATE TABLE IF NOT EXISTS kullanicilar (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(190) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE,
    fakulte VARCHAR(40) NOT NULL DEFAULT '',
    sifre_hash VARCHAR(200) NULL,
    kvkk_onay DATETIME NOT NULL,
    created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS giris_kodlari (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(190) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    kod_hash CHAR(64) NOT NULL,
    kvkk TINYINT(1) NOT NULL DEFAULT 0,
    deneme INT NOT NULL DEFAULT 0,
    son DATETIME NOT NULL,
    created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (email, created)
  )`,
  // Site geneli günlük e-posta sayacı (e-posta paketinin kotasını korur); gün Türkiye saatine göre
  `CREATE TABLE IF NOT EXISTS eposta_sayaci (
    gun DATE PRIMARY KEY,
    n INT NOT NULL DEFAULT 0
  )`,
  // Fotoğrafla atık tanıma sayacı (API maliyetini sınırlar); kullanici_id 0 site toplamıdır
  `CREATE TABLE IF NOT EXISTS gorsel_sayaci (
    gun DATE NOT NULL,
    kullanici_id INT NOT NULL,
    n INT NOT NULL DEFAULT 0,
    PRIMARY KEY (gun, kullanici_id)
  )`,
  // Hazır verinin bir kez yüklendiğini hatırlar: silinen hazır kayıtlar geri gelmesin
  `CREATE TABLE IF NOT EXISTS kurulum (
    anahtar VARCHAR(40) PRIMARY KEY,
    created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS oturumlar (
    token_hash CHAR(64) PRIMARY KEY,
    kullanici_id INT NOT NULL,
    son DATETIME NOT NULL,
    FOREIGN KEY (kullanici_id) REFERENCES kullanicilar(id) ON DELETE CASCADE
  )`,
  `CREATE TABLE IF NOT EXISTS kutular (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ad VARCHAR(120) NOT NULL,
    lat DOUBLE NOT NULL,
    lon DOUBLE NOT NULL,
    turler VARCHAR(100) NOT NULL,
    tarif VARCHAR(500) NOT NULL DEFAULT '',
    pasif TINYINT(1) NOT NULL DEFAULT 0,
    test TINYINT(1) NOT NULL DEFAULT 0,
    qr CHAR(12) NOT NULL UNIQUE,
    created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS rehber (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ad VARCHAR(120) NOT NULL,
    es_anlamlilar VARCHAR(500) NOT NULL DEFAULT '',
    kutu VARCHAR(20) NOT NULL,
    gerekce VARCHAR(1000) NOT NULL DEFAULT '',
    kaynak VARCHAR(500) NOT NULL DEFAULT '',
    dogrulandi TINYINT(1) NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE IF NOT EXISTS bildirimler (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kutu_id INT NOT NULL,
    kullanici_id INT NOT NULL,
    tur VARCHAR(20) NOT NULL,
    aciklama VARCHAR(300) NOT NULL DEFAULT '',
    foto MEDIUMBLOB NULL,
    foto_tip VARCHAR(40) NULL,
    durum VARCHAR(20) NOT NULL DEFAULT '',
    created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (kullanici_id, created),
    INDEX (kutu_id, tur, durum),
    FOREIGN KEY (kutu_id) REFERENCES kutular(id) ON DELETE CASCADE,
    FOREIGN KEY (kullanici_id) REFERENCES kullanicilar(id) ON DELETE CASCADE
  )`,
  // Eko Sayaç: QR okutmada (konum doğrulanmış) seçilen atıklar; puan vermez, yalnızca etki hesabı
  `CREATE TABLE IF NOT EXISTS atiklar (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kullanici_id INT NOT NULL,
    kutu_id INT NULL,
    atik VARCHAR(30) NOT NULL,
    adet INT NOT NULL,
    created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (kullanici_id),
    FOREIGN KEY (kullanici_id) REFERENCES kullanicilar(id) ON DELETE CASCADE,
    FOREIGN KEY (kutu_id) REFERENCES kutular(id) ON DELETE SET NULL
  )`,
  // Kim kime hangi rolü verdi (görevli denetimi)
  `CREATE TABLE IF NOT EXISTS rol_kayitlari (
    id INT AUTO_INCREMENT PRIMARY KEY,
    hedef_id INT NOT NULL,
    veren_id INT NULL,
    eski VARCHAR(10) NOT NULL,
    yeni VARCHAR(10) NOT NULL,
    created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hedef_id) REFERENCES kullanicilar(id) ON DELETE CASCADE,
    FOREIGN KEY (veren_id) REFERENCES kullanicilar(id) ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS puanlar (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kullanici_id INT NOT NULL,
    tur VARCHAR(20) NOT NULL,
    puan INT NOT NULL,
    kutu_id INT NULL,
    bildirim_id INT NULL UNIQUE,
    created DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX (kullanici_id, created),
    FOREIGN KEY (kullanici_id) REFERENCES kullanicilar(id) ON DELETE CASCADE,
    FOREIGN KEY (kutu_id) REFERENCES kutular(id) ON DELETE SET NULL,
    FOREIGN KEY (bildirim_id) REFERENCES bildirimler(id) ON DELETE SET NULL
  )`,
]

export async function tablolariKur() {
  for (const t of TABLOLAR) await db.query(`${t} ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`)
  // Sonradan eklenen sütunlar canlıdaki eski tablolara da eklenir
  await sutunEkle('kullanicilar', 'sifre_hash', 'VARCHAR(200) NULL AFTER fakulte')
  await sutunEkle('kullanicilar', 'rol', "VARCHAR(10) NOT NULL DEFAULT 'ogrenci' AFTER sifre_hash")
  await sutunEkle('kutular', 'test', 'TINYINT(1) NOT NULL DEFAULT 0 AFTER pasif')
}

async function sutunEkle(tablo, sutun, tanim) {
  const [var_] = await db.query(
    'SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?',
    [tablo, sutun],
  )
  if (!var_.length) await db.query(`ALTER TABLE ${tablo} ADD COLUMN ${sutun} ${tanim}`)
}

// Bir veri adımını yalnızca bir kez çalıştırır; anahtar önce alınır, aynı anda açılan iki süreç iki kez çalıştırmasın
async function birKez(anahtar, fn) {
  const [al] = await db.query('INSERT IGNORE INTO kurulum (anahtar) VALUES (?)', [anahtar])
  if (!al.affectedRows) return 0
  try {
    return await fn()
  } catch (err) {
    await db.query('DELETE FROM kurulum WHERE anahtar = ?', [anahtar])
    throw err
  }
}

// Hazır veriyi yalnızca bir kez ve tablo boşken yükler
const birKezYukle = (anahtar, tablo, yukle) =>
  birKez(anahtar, async () => {
    const [[{ n }]] = await db.query(`SELECT COUNT(*) n FROM ${tablo}`)
    return n > 0 ? 0 : await yukle()
  })

const topluEkle = async (sql, satirlar) => {
  for (let i = 0; i < satirlar.length; i += 300) await db.query(sql, [satirlar.slice(i, i + 300)])
  return satirlar.length
}

// Hazır rehber (server/rehber-veri.js), doğrulanmamış olarak
export const rehberYukle = () =>
  birKezYukle('rehber', 'rehber', () =>
    topluEkle(
      'INSERT INTO rehber (ad, es_anlamlilar, kutu, gerekce, kaynak) VALUES ?',
      rehberKayitlari().map((r) => [r.ad, r.es_anlamlilar, r.kutu, r.gerekce, r.kaynak]),
    ),
  )

// Organik, atık yağ, tekstil ve ilaç ayrı tür oldu: daha önce yüklenmiş, henüz doğrulanmamış hazır kayıtlar yeni türe taşınır
export const rehberTurleriV2 = () =>
  birKez('rehber_turler_v2', async () => {
    let n = 0
    for (const tur of ['organik', 'atik_yag', 'tekstil', 'ilac']) {
      const adlar = rehberKayitlari().filter((r) => r.kutu === tur).map((r) => r.ad)
      const [r] = await db.query("UPDATE rehber SET kutu = ? WHERE ad IN (?) AND dogrulandi = 0 AND kutu IN ('ozel', 'genel')", [tur, adlar])
      n += r.affectedRows
    }
    return n
  })

// Proje sahibinin kararıyla (2026-12-24) o güne kadarki tüm rehber kayıtları doğrulanmış sayıldı: yarışmada sorulur
export const rehberHepsiDogrulandi = () =>
  birKez('rehber_dogrulandi', async () => (await db.query('UPDATE rehber SET dogrulandi = 1 WHERE dogrulandi = 0'))[0].affectedRows)

// Rehber eki (server/rehber-ek.js): rehberde aynı adla kayıt yoksa doğrulanmış olarak bir kez eklenir
export const rehberEkYukle = () =>
  birKez('rehber_ek_1', async () => {
    const [mevcut] = await db.query('SELECT ad FROM rehber')
    const var_ = new Set(mevcut.map((r) => r.ad.toLocaleLowerCase('tr')))
    return topluEkle(
      'INSERT INTO rehber (ad, es_anlamlilar, kutu, gerekce, kaynak, dogrulandi) VALUES ?',
      rehberKayitlari(REHBER_EK)
        .filter((r) => !var_.has(r.ad.toLocaleLowerCase('tr')))
        .map((r) => [r.ad, r.es_anlamlilar, r.kutu, r.gerekce, r.kaynak, 1]),
    )
  })

export const yeniQr = () => Array.from({ length: 12 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[randomInt(32)]).join('')

// Sahadan alınan gerçek kutu envanteri (server/gercek-kutular.json, kaynak: KTÜ Yeşil İz koordinat Excel'i).
// Krokiden eklenmiş eski test kutuları silinir; görevli önceden gerçek kutu girdiyse envanter eklenmez (çift kayıt olmasın).
export const gercekKutularYukle = () =>
  birKez('gercek_kutular', async () => {
    await db.query('DELETE FROM kutular WHERE test = 1')
    const [[{ n }]] = await db.query('SELECT COUNT(*) n FROM kutular')
    if (n > 0) return 0
    // Aynı koordinattaki ikinci kutu ~3 m doğuya kaydırılır: haritada pinler üst üste binmesin
    const gorulen = new Set()
    return topluEkle(
      'INSERT INTO kutular (ad, lat, lon, turler, tarif, qr) VALUES ?',
      GERCEK_KUTULAR.map((k) => {
        let lon = k.lon
        while (gorulen.has(`${k.lat},${lon}`)) lon = +(lon + 0.00004).toFixed(6)
        gorulen.add(`${k.lat},${lon}`)
        return [k.ad, k.lat, lon, k.turler, `${k.tip}: ${k.bolmeler}`.slice(0, 500), yeniQr()]
      }),
    )
  })

// Tablolar bir kez kurulur; başarısız olursa sonraki istekte yeniden denenir
let kurulum = null
export function dbHazir() {
  kurulum ??= tablolariKur()
    .then(rehberYukle)
    .then(rehberTurleriV2)
    .then(rehberHepsiDogrulandi)
    .then(rehberEkYukle)
    .then(gercekKutularYukle)
    .catch((err) => {
      kurulum = null
      throw err
    })
  return kurulum
}

// Bir kullanıcının işlemlerini sıraya sokar: aynı anda gelen isteklerle günlük sınırlar aşılmasın
export async function kullaniciIslemi(kullaniciId, fn) {
  const c = await db.getConnection()
  try {
    await c.beginTransaction()
    await c.query('SELECT id FROM kullanicilar WHERE id = ? FOR UPDATE', [kullaniciId])
    const sonuc = await fn(c)
    await c.commit()
    return sonuc
  } catch (err) {
    await c.rollback()
    throw err
  } finally {
    c.release()
  }
}
