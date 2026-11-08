export const TURLER = {
  plastik: { ad: 'Plastik', renk: '#e0a400' },
  kagit: { ad: 'Kağıt', renk: '#2f6fd6' },
  cam: { ad: 'Cam', renk: '#1f9e6e' },
  metal: { ad: 'Metal', renk: '#7a8691' },
  pil: { ad: 'Pil', renk: '#d64545' },
  e_atik: { ad: 'E-Atık', renk: '#8a4fd1' },
  genel: { ad: 'Genel atık', renk: '#4a4a4a' },
  // kampüs kutusuna atılmaz: eczane, atık yağ, tekstil, tehlikeli atık, büyük eşya vb. teslim noktası
  ozel: { ad: 'Özel toplama', renk: '#a0522d' },
}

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
  { ad: 'İlk Adım', aciklama: 'İlk QR okutma', kazanildi: (p) => qrlar(p).length > 0 },
  { ad: 'Kaşif', aciklama: '5 farklı kutu okut', kazanildi: (p) => new Set(qrlar(p).map((x) => x.kutu)).size >= 5 },
  { ad: 'Gözcü', aciklama: '3 onaylı bildirim', kazanildi: (p) => p.filter((x) => x.tur === 'bildirim').length >= 3 },
  { ad: 'Bilge', aciklama: 'Bilgi yarışmasında tam puan (10)', kazanildi: (p) => p.some((x) => x.tur === 'bilgi' && x.puan >= 10) },
  { ad: 'Yeşil 100', aciklama: 'Toplam 100 puan', kazanildi: (p) => p.reduce((t, x) => t + x.puan, 0) >= 100 },
]
