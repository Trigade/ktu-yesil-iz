import mysql from 'mysql2/promise'
import { rehberKayitlari } from './rehber-veri.js'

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
  // Şifre sütunu sonradan eklendi; canlıdaki eski tabloya da eklenir
  const [sutun] = await db.query(
    "SELECT 1 FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'kullanicilar' AND COLUMN_NAME = 'sifre_hash'",
  )
  if (!sutun.length) await db.query('ALTER TABLE kullanicilar ADD COLUMN sifre_hash VARCHAR(200) NULL AFTER fakulte')
}

// Rehber boşsa hazır kayıtlar (server/rehber-veri.js) doğrulanmamış olarak bir kez yüklenir
export async function rehberYukle() {
  const [[{ n }]] = await db.query('SELECT COUNT(*) n FROM rehber')
  if (n > 0) return 0
  const satirlar = rehberKayitlari().map((r) => [r.ad, r.es_anlamlilar, r.kutu, r.gerekce, r.kaynak])
  for (let i = 0; i < satirlar.length; i += 300)
    await db.query('INSERT INTO rehber (ad, es_anlamlilar, kutu, gerekce, kaynak) VALUES ?', [satirlar.slice(i, i + 300)])
  return satirlar.length
}

// Tablolar bir kez kurulur; başarısız olursa sonraki istekte yeniden denenir
let kurulum = null
export function dbHazir() {
  kurulum ??= tablolariKur().then(rehberYukle).catch((err) => {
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
