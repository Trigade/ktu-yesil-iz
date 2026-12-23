// Service worker: uygulama kabuğu çevrimdışı da açılsın. API ve harita karoları hiç önbelleğe alınmaz
// (puan, kutu ve oturum verisi her zaman sunucudan gelsin). Sürümü değiştirince eski önbellek silinir.
const SURUM = 'yesiliz-v3'
const KABUK = ['/', '/manifest.webmanifest', '/logo.png', '/logo.svg', '/icon-192.png']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SURUM).then((c) => c.addAll(KABUK)))
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a !== SURUM).map((a) => caches.delete(a))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  const istek = e.request
  const url = new URL(istek.url)
  if (istek.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return

  // Sayfa: önce ağ (yeni sürüm hemen gelsin), ağ yoksa kayıtlı kabuk
  if (istek.mode === 'navigate') {
    e.respondWith(
      fetch(istek)
        .then((yanit) => {
          if (yanit.ok) {
            const kopya = yanit.clone()
            caches.open(SURUM).then((c) => c.put('/', kopya))
          }
          return yanit
        })
        .catch(() => caches.match('/')),
    )
    return
  }

  // Derlenmiş dosyalar (adları içerikle değişir), ikonlar, rozetler: önce önbellek
  e.respondWith(
    caches.match(istek).then(
      (kayitli) =>
        kayitli ||
        fetch(istek).then((yanit) => {
          if (yanit.ok) {
            const kopya = yanit.clone()
            caches.open(SURUM).then((c) => c.put(istek, kopya))
          }
          return yanit
        }),
    ),
  )
})
