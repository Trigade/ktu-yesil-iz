// Renk ve kutu adları Sıfır Atık Yönetmeliği renk kodlarına göre (sunum ekibinin tasarımıyla aynı)
export const TURLER = {
  kagit: { ad: 'Kağıt', kutu: 'Mavi Kutu', aciklama: 'Kağıt & Karton', renk: '#1e6fd9', emoji: '📄' },
  plastik: { ad: 'Plastik', kutu: 'Sarı Kutu', aciklama: 'Plastik & Ambalaj', renk: '#e8b400', emoji: '🧴' },
  cam: { ad: 'Cam', kutu: 'Yeşil Kutu', aciklama: 'Cam şişe & kavanoz', renk: '#2e9d4a', emoji: '🍾' },
  metal: { ad: 'Metal', kutu: 'Gri Kutu', aciklama: 'Metal & Alüminyum', renk: '#7d8790', emoji: '🥫' },
  organik: { ad: 'Organik', kutu: 'Kahverengi Kutu', aciklama: 'Organik / Kompost', renk: '#7a4b27', emoji: '🍌' },
  pil: { ad: 'Pil', kutu: 'Atık Pil Kutusu', aciklama: 'Atık pil (tehlikeli)', renk: '#e05a1b', emoji: '🔋' },
  e_atik: { ad: 'E-Atık', kutu: 'E-Atık Kutusu', aciklama: 'Elektronik atık', renk: '#7b3fbf', emoji: '📱' },
  atik_yag: { ad: 'Atık Yağ', kutu: 'Atık Yağ Bidonu', aciklama: 'Bitkisel atık yağ', renk: '#b8860b', emoji: '🛢️' },
  tekstil: { ad: 'Tekstil', kutu: 'Tekstil Kumbarası', aciklama: 'Giysi & tekstil', renk: '#d63d7a', emoji: '👕' },
  ilac: { ad: 'İlaç', kutu: 'Atık İlaç Kutusu', aciklama: 'Atık ilaç (eczane)', renk: '#c62828', emoji: '💊' },
  genel: { ad: 'Genel atık', kutu: 'Siyah Kutu', aciklama: 'Geri dönüşmeyen atık', renk: '#2b2b2b', emoji: '🗑️' },
  // kampüs kutusuna atılmaz: tehlikeli atık, büyük eşya, laboratuvar atığı vb. teslim noktası
  ozel: { ad: 'Özel toplama', kutu: 'Özel toplama', aciklama: 'Teslim noktasına götürün', renk: '#6d4c41', emoji: '⚠️' },
}
export const MERKEZ = [40.9952, 39.7712] // Kanuni Kampüsü ortası
export const KATMANLAR = {
  sokak: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  },
  uydu: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Uydu: Esri, Maxar, Earthstar Geographics',
    // Esri kampüs için 18'in üstünde "Map data not yet available" karosu döner; üstünde 18'i büyüt
    maxNativeZoom: 18,
  },
}

// Kampüs kutularında bulunabilecek türler (genel ve özel toplama kutu türü değil)
export const KUTU_TURLERI = Object.keys(TURLER).filter((t) => t !== 'genel' && t !== 'ozel')

// Haritadaki pin emojisi: tek türlü kutuda o türün emojisi, karma kutularda kutunun cinsine göre
// 3/4 bölmeli sıfır atık ünitesi: kâğıt, plastik, metal bölmelerinin yanında gri "diğer atık" bölmesi de var
// (mobil atık merkezleri de bu türleri alır ama gri bölmesi yok)
export const griBolmeli = (turler) =>
  ['kagit', 'plastik', 'metal'].every((t) => turler.includes(t)) && !['pil', 'atik_yag', 'ilac'].some((t) => turler.includes(t))

// Atık bu kutuya atılabilir mi: genel atık yalnızca gri bölmeye
export const atikUygun = (atik, turler) => (atik.tur === 'genel' ? griBolmeli(turler) : turler.includes(atik.tur))

export function kutuEmoji(turler) {
  const s = new Set(turler)
  if (s.size === 1) return TURLER[turler[0]]?.emoji || '♻️'
  if (s.has('pil') || s.has('atik_yag') || s.has('ilac')) return '🚛' // mobil atık getirme merkezi
  if (!s.has('kagit') && s.has('plastik') && s.has('metal')) return '🥤' // depozito makinesi
  if (griBolmeli(turler)) return '🚮' // sıfır atık ünitesi (3/4 bölmeli)
  return '♻️'
}

// Sunucu da kullanır (server/kurallar.js → yetkiler)
export const ROLLER = { ogrenci: 'Öğrenci', editor: 'Rehber editörü', gorevli: 'Görevli', yonetici: 'Yönetici' }

export const SORUNLAR = {
  dolu: 'Kutu dolu',
  hasarli: 'Kutu hasarlı / kırık',
  etiket: 'Etiket yok / okunmuyor',
  istek: 'İstek / öneri (yeni kutu, ek tür…)',
  diger: 'Diğer',
}

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }

// "Cips Poşeti" ile "cips poseti" aynı sonucu versin
export function normalize(s) {
  return (s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (h) => HARF[h]).trim()
}

export function araRehber(kayitlar, sorgu) {
  const q = normalize(sorgu)
  if (!q) return []
  // önce adı aramayla başlayanlar, sonra adında geçenler, en son yalnızca eş anlamlısında geçenler
  const sira = (k) => {
    const ad = normalize(k.ad)
    return ad.startsWith(q) ? 0 : ad.includes(q) ? 1 : 2
  }
  return kayitlar
    .filter((k) => normalize(`${k.ad} ${k.es_anlamlilar}`).includes(q))
    .map((k) => [sira(k), k])
    .sort((a, b) => a[0] - b[0])
    .map(([, k]) => k)
}

// İki nokta arası kuş uçuşu mesafe (metre), haversine
export function mesafe(a, b) {
  const R = 6371000
  const rad = (d) => (d * Math.PI) / 180
  const dLat = rad(b.lat - a.lat)
  const dLon = rad(b.lon - a.lon)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

// ~80 m/dk yürüme hızı
export const yurumeDk = (m) => Math.max(1, Math.round(m / 80))

export function enYakin(kutular, konum) {
  let en = null
  for (const k of kutular) {
    const m = mesafe(konum, k.konum)
    if (!en || m < en.m) en = { kutu: k, m }
  }
  return en
}

// Yürüyüş rotası: OpenStreetMap Almanya'nın (FOSSGIS) yaya yönlendirme servisi. Konum yalnızca kullanıcı rota isteyince gönderilir.
export const ROTA_SERVISI = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot'
export function rotaCoz(yanit) {
  const r = yanit?.routes?.[0]
  if (yanit?.code !== 'Ok' || !r) throw new Error('Rota bulunamadı.')
  return { nokta: r.geometry.coordinates.map(([lon, lat]) => [lat, lon]), m: r.distance, dk: Math.max(1, Math.round(r.duration / 60)) }
}
export async function yuruyusRotasi(bas, hedef) {
  const y = await fetch(`${ROTA_SERVISI}/${bas.lon},${bas.lat};${hedef.lon},${hedef.lat}?overview=full&geometries=geojson`).catch(() => null)
  if (!y?.ok) throw new Error('Rota servisine ulaşılamadı.')
  return rotaCoz(await y.json())
}

// Kutu etiketindeki QR "<site>/?qr=<kod>" bağlantısıdır; çıplak 12 karakterlik kod da kabul edilir. Kodu sunucu doğrular.
export function qrKodu(metin) {
  const m = String(metin).trim()
  if (/^[a-z0-9]{12}$/.test(m)) return m
  try {
    const kod = new URL(m).searchParams.get('qr')
    return kod && /^[a-z0-9]{12}$/.test(kod) ? kod : null
  } catch {
    return null
  }
}

export const yolTarifi = ({ lat, lon }) =>
  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}&travelmode=walking`

// TASLAK: backend'deki FAKULTELER ile aynı anahtarlar; güncel listeyle doğrulanmalı
export const FAKULTELER = {
  dis_hekimligi: 'Diş Hekimliği',
  eczacilik: 'Eczacılık',
  edebiyat: 'Edebiyat',
  fen: 'Fen',
  iibf: 'İktisadi ve İdari Bilimler',
  ilahiyat: 'İlahiyat',
  mimarlik: 'Mimarlık',
  muhendislik: 'Mühendislik',
  orman: 'Orman',
  saglik_bilimleri: 'Sağlık Bilimleri',
  tip: 'Tıp',
  of_teknoloji: 'Of Teknoloji',
  surmene_deniz: 'Sürmene Deniz Bilimleri',
  diger: 'Diğer / Personel',
}

const qrlar = (p) => p.filter((x) => x.tur === 'qr')

export const ROZETLER = [
  { ad: 'İlk Adım', gorsel: 'ilk-adim', aciklama: 'İlk QR okutma', kazanildi: (p) => qrlar(p).length > 0 },
  { ad: 'Kaşif', gorsel: 'kasif', aciklama: '5 farklı kutu okut', kazanildi: (p) => new Set(qrlar(p).map((x) => x.kutu)).size >= 5 },
  { ad: 'Gözcü', gorsel: 'gozcu', aciklama: '3 onaylı bildirim', kazanildi: (p) => p.filter((x) => x.tur === 'bildirim').length >= 3 },
  { ad: 'Bilge', gorsel: 'bilge', aciklama: 'Bilgi yarışmasında tam puan (10)', kazanildi: (p) => p.some((x) => x.tur === 'bilgi' && x.puan >= 10) },
  { ad: 'Yeşil 100', gorsel: 'yesil-100', aciklama: 'Toplam 100 puan', kazanildi: (p) => p.reduce((t, x) => t + x.puan, 0) >= 100 },
]

// Eko Sayaç: 1 adet için yaklaşık korunan su (litre) ve önlenen CO₂ (kg). Katsayılar sunum ekibinin tasarımından;
// biyoloji ekibi kaynaklarla doğrulamalı. Türler bizim rehberle uyumlu (cips paketi, karton bardak, plastik çatal genel atık
// olduğu için listede yok; süt kutusu kâğıt).
export const ATIKLAR = [
  { id: 'pet', ad: 'PET şişe', emoji: '🧴', tur: 'plastik', su: 3, co2: 0.05 },
  { id: 'plastik_kap', ad: 'Plastik kap / yoğurt kabı', emoji: '🥛', tur: 'plastik', su: 1.5, co2: 0.04 },
  { id: 'poset', ad: 'Poşet / streç film (temiz)', emoji: '🛍️', tur: 'plastik', su: 0.5, co2: 0.02 },
  { id: 'deterjan', ad: 'Deterjan / şampuan şişesi', emoji: '🧼', tur: 'plastik', su: 2, co2: 0.06 },
  { id: 'gida_ambalaji', ad: 'Gıda ambalajı (plastik paket, tepsi)', emoji: '🥡', tur: 'plastik', su: 1, co2: 0.03 },
  { id: 'kagit', ad: 'Kâğıt (10 yaprak)', emoji: '📄', tur: 'kagit', su: 1.3, co2: 0.05 },
  { id: 'gazete', ad: 'Gazete / dergi / broşür', emoji: '📰', tur: 'kagit', su: 3, co2: 0.1 },
  { id: 'karton', ad: 'Karton kutu', emoji: '📦', tur: 'kagit', su: 6, co2: 0.2 },
  { id: 'defter', ad: 'Defter / kitap', emoji: '📓', tur: 'kagit', su: 5, co2: 0.15 },
  { id: 'tetrapak', ad: 'Süt / meyve suyu kutusu', emoji: '🧃', tur: 'kagit', su: 1, co2: 0.04 },
  { id: 'cam_sise', ad: 'Cam şişe', emoji: '🍾', tur: 'cam', su: 1, co2: 0.1 },
  { id: 'cam_kavanoz', ad: 'Cam kavanoz', emoji: '🫙', tur: 'cam', su: 1, co2: 0.1 },
  { id: 'teneke', ad: 'Alüminyum içecek kutusu', emoji: '🥫', tur: 'metal', su: 1.5, co2: 0.14 },
  { id: 'konserve', ad: 'Konserve kutusu', emoji: '🥫', tur: 'metal', su: 2, co2: 0.1 },
  { id: 'folyo', ad: 'Alüminyum folyo / tepsi (temiz)', emoji: '🍱', tur: 'metal', su: 0.5, co2: 0.05 },
  { id: 'sprey', ad: 'Boş sprey kutusu', emoji: '🧯', tur: 'metal', su: 1, co2: 0.08 },
  { id: 'organik', ad: 'Meyve-sebze kabuğu / yemek artığı', emoji: '🍌', tur: 'organik', su: 0, co2: 0.05 },
  { id: 'pil', ad: 'Pil', emoji: '🔋', tur: 'pil', su: 100, co2: 0.02 },
  { id: 'sarj_pil', ad: 'Şarjlı pil / batarya', emoji: '🪫', tur: 'pil', su: 150, co2: 0.05 },
  { id: 'telefon', ad: 'Telefon / kulaklık / kablo', emoji: '📱', tur: 'e_atik', su: 50, co2: 1 },
  { id: 'ampul', ad: 'LED / floresan ampul', emoji: '💡', tur: 'e_atik', su: 20, co2: 0.1 },
  { id: 'kucuk_ev', ad: 'Küçük ev aleti', emoji: '🔌', tur: 'e_atik', su: 80, co2: 2 },
  { id: 'atik_yag', ad: 'Kızartma yağı (1 litre)', emoji: '🛢️', tur: 'atik_yag', su: 1000, co2: 2 },
  { id: 'kiyafet', ad: 'Kıyafet / ayakkabı', emoji: '👕', tur: 'tekstil', su: 500, co2: 2 },
  { id: 'ilac', ad: 'Süresi geçmiş ilaç', emoji: '💊', tur: 'ilac', su: 50, co2: 0 },
  // geri dönüştürülemez: gri bölmeye atılır, tasarrufa ve "geri dönüşüme gitti" sayısına eklenmez
  { id: 'kagit_mendil', ad: 'Kâğıt mendil / peçete', emoji: '🧻', tur: 'genel', su: 0, co2: 0 },
  { id: 'islak_mendil', ad: 'Islak mendil', emoji: '🫧', tur: 'genel', su: 0, co2: 0 },
]
// 1 duş ≈ 60 L su; 1 ağaç ≈ 0,06 kg CO₂/gün emer; ortalama araba ≈ 0,12 kg CO₂/km
export const ESDEGER = { dusL: 60, agacGunKg: 0.06, arabaKmKg: 0.12 }
export const QR_ATIK_SINIRI = 10 // bir QR okutmada en çok kaç adet

// QR okutmada seçilen atıkları doğrular: { id: adet } → [[id, adet]]; hatalıysa null
export function atikSecimi(secim, kutuTurleri) {
  if (secim == null) return []
  if (typeof secim !== 'object' || Array.isArray(secim)) return null
  const satirlar = Object.entries(secim).filter(([, n]) => n !== 0)
  let toplam = 0
  for (const [id, n] of satirlar) {
    const a = ATIKLAR.find((x) => x.id === id)
    if (!a || !atikUygun(a, kutuTurleri) || !Number.isInteger(n) || n < 1) return null
    toplam += n
  }
  return toplam <= QR_ATIK_SINIRI ? satirlar : null
}

// [[id, adet]] → { su, co2, adet }
export function ekoToplam(satirlar) {
  const t = { su: 0, co2: 0, adet: 0 }
  for (const [id, n] of satirlar) {
    const a = ATIKLAR.find((x) => x.id === id)
    if (!a || a.tur === 'genel') continue
    t.su += a.su * n
    t.co2 += a.co2 * n
    t.adet += n
  }
  return t
}
