// Saf kurallar: veritabanı bilmez, test edilir (kurallar.test.js)
import { ROLLER } from '../web/src/lib.js'

export const PUAN = { qr: 5, bildirim: 10, bilgiDogru: 2 }
export const SINIR = { qrMetre: 50, qrDogruluk: 100, qrGunluk: 3, bildirimGunluk: 10, gorselGunluk: 10, kodGunluk: 6, kodDeneme: 5 }
// web/src/lib.js → KUTU_TURLERI ile aynı
export const TURLER = ['kagit', 'plastik', 'cam', 'metal', 'organik', 'pil', 'e_atik', 'atik_yag', 'tekstil', 'ilac']
export const SORUNLAR = ['dolu', 'hasarli', 'etiket', 'istek', 'diger']
// TASLAK liste: web/src/lib.js → FAKULTELER ile aynı anahtarlar
export const FAKULTELER = [
  'dis_hekimligi', 'eczacilik', 'edebiyat', 'fen', 'iibf', 'ilahiyat', 'mimarlik',
  'muhendislik', 'orman', 'saglik_bilimleri', 'tip', 'of_teknoloji', 'surmene_deniz', 'diger',
]
// Aynı e-postaya n. koddan sonra yeni kod için beklenecek dakika (Fibonacci): 1, 2, 3, 5, 8…
export function kodBeklemeDk(n) {
  let [a, b] = [1, 2]
  for (let i = 1; i < n; i++) [a, b] = [b, a + b]
  return n > 0 ? a : 0
}
const ALAN_ADLARI = ['ogr.ktu.edu.tr', 'ktu.edu.tr']
// SADECE_KTU=1 ise yalnızca KTÜ adresleri kabul edilir; şimdilik kapalı, her e-posta ile girilebilir
export const sadeceKtu = () => process.env.SADECE_KTU === '1'

export function epostaKontrol(email, yalnizKtu = sadeceKtu()) {
  const e = String(email || '').trim().toLowerCase()
  const [ad, alan, fazla] = e.split('@')
  // yalnızca ASCII: veritabanında "é" ile "e" gibi harfler aynı hesap sayılmasın
  const alanGecerli = yalnizKtu ? ALAN_ADLARI.includes(alan) : /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(alan || '')
  return /^[a-z0-9._%+-]+$/.test(ad || '') && fazla === undefined && alanGecerli && e.length <= 190 ? e : null
}

// Sabit yöneticiler ortam değişkeninden gelir (eski adı GOREVLILER); panelden kimse yönetici yapılamaz
export function yoneticiMi(email) {
  return (process.env.YONETICILER ?? process.env.GOREVLILER ?? '').toLowerCase().split(',').map((s) => s.trim()).includes(email)
}

// Panelden verilebilen roller (yönetici yalnızca ortam değişkeninden)
export const VERILEBILIR = ['ogrenci', 'editor', 'gorevli']
const IZINLER = {
  rehber: ['editor', 'gorevli', 'yonetici'],
  bildirim: ['gorevli', 'yonetici'],
  kutu: ['gorevli', 'yonetici'],
  rol: ['yonetici'],
}
export const etkinRol = (email, rol) => (yoneticiMi(email) ? 'yonetici' : ROLLER[rol] ? rol : 'ogrenci')
export const izinler = (rol) => Object.keys(IZINLER).filter((i) => IZINLER[i].includes(rol))

// Türkiye saati (UTC+3, yaz saati yok) ile günün, haftanın (pazartesi) ve ayın başlangıcı; UTC Date döner
const TR = 3 * 3600 * 1000
function trGece(simdi) {
  const d = new Date(simdi.getTime() + TR)
  d.setUTCHours(0, 0, 0, 0)
  return d
}
export const trGunBasi = (simdi = new Date()) => new Date(trGece(simdi).getTime() - TR)
export function trHaftaBasi(simdi = new Date()) {
  const d = trGece(simdi)
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7))
  return new Date(d.getTime() - TR)
}
export function trAyBasi(simdi = new Date()) {
  const d = trGece(simdi)
  d.setUTCDate(1)
  return new Date(d.getTime() - TR)
}
