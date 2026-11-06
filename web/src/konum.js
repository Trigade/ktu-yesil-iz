const MESAJ = {
  1: 'Konum izni verilmedi. iPhone: Ayarlar → Gizlilik ve Güvenlik → Konum Servisleri → Safari Web Siteleri → "Kullanırken". Android: tarayıcının site ayarlarından bu siteye konum izni verin. Sonra sayfayı yenileyin.',
  2: 'Konum bulunamadı. Telefonun konum servisinin açık olduğundan emin olun.',
  3: 'Konum zamanında alınamadı. Açık alanda tekrar deneyin.',
}

// Hassas konum dener; iç mekânda GPS zaman aşımına düşerse daha az hassas konumla bir kez daha dener
export function konumAl() {
  return new Promise((tamam, hata) => {
    if (!navigator.geolocation) return hata(new Error('Tarayıcınız konum özelliğini desteklemiyor.'))
    const dene = (hassas) =>
      navigator.geolocation.getCurrentPosition(
        (p) => tamam(p.coords),
        (e) => (e.code === 3 && hassas ? dene(false) : hata(new Error(MESAJ[e.code] || MESAJ[2]))),
        hassas ? { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 } : { timeout: 15000, maximumAge: 60000 },
      )
    dene(true)
  })
}
