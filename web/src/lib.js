export const TURLER = {
  plastik: { ad: 'Plastik', renk: '#e0a400' },
  kagit: { ad: 'Kağıt', renk: '#2f6fd6' },
  cam: { ad: 'Cam', renk: '#1f9e6e' },
  metal: { ad: 'Metal', renk: '#7a8691' },
  pil: { ad: 'Pil', renk: '#d64545' },
  e_atik: { ad: 'E-Atık', renk: '#8a4fd1' },
  genel: { ad: 'Genel atık', renk: '#4a4a4a' },
}

export const SORUNLAR = {
  dolu: 'Kutu dolu',
  hasarli: 'Kutu hasarlı / kırık',
  etiket: 'Etiket yok / okunmuyor',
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
  return kayitlar.filter((k) => normalize(`${k.ad} ${k.es_anlamlilar}`).includes(q))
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
