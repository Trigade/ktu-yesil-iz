// Kullanıcı akışları gerçek tarayıcıda: harita, rehber, kayıt/giriş, QR puanı, bildirim onayı, roller, yarışma
import { expect, test } from '@playwright/test'
import { SIFRE, YONETICI, disariyiKes, hesap, oturumla, sonKod, yetkili } from './yardim.js'

// Biyoloji Bölümü Üstü Camii önündeki 3 bölmeli ünite (server/gercek-kutular.json)
const KUTU = { ad: 'Biyoloji Bölümü Üstü Camii', lat: 40.9953, lon: 39.77085 }

test.beforeEach(async ({ page }) => {
  await disariyiKes(page)
})

test('ziyaretçi kutuları görür, türe göre süzer ve en yakın kutuya rota çizer', async ({ page, context }) => {
  await context.setGeolocation({ latitude: KUTU.lat + 0.00005, longitude: KUTU.lon, accuracy: 10 })
  await page.goto('/')
  await expect(page.locator('.leaflet-marker-icon')).toHaveCount(55)

  await page.getByRole('button', { name: 'Tekstil' }).click()
  await expect(page.locator('.leaflet-marker-icon')).toHaveCount(1)
  await page.getByRole('button', { name: 'Tümü' }).click()
  await expect(page.locator('.leaflet-marker-icon')).toHaveCount(55)

  await page.getByRole('button', { name: /En yakın kutuyu bul/ }).click()
  const kart = page.locator('.kart')
  await expect(kart).toContainText(KUTU.ad)
  await expect(kart).toContainText('Kuş uçuşu')
  await kart.getByRole('button', { name: /Yürüyüş rotasını göster/ }).click()
  await expect(kart).toContainText('Yürüyerek 142 m · ~2 dk')
  await expect(page.locator('path.leaflet-interactive')).not.toHaveCount(0)
  await expect(kart.getByRole('link', { name: "Google Haritalar'da aç" })).toHaveAttribute('href', /travelmode=walking/)
})

test('atık rehberinde arama', async ({ page }) => {
  await page.goto('/')
  await page.locator('.alt-sekmeler').getByRole('button', { name: 'Atık Rehberi' }).click()
  await page.getByLabel('Atık ara').fill('kalem pil')
  await expect(page.locator('.sonuclar')).toContainText('Kalem pil')
  await expect(page.locator('.sonuclar')).toContainText('Pil')
})

test('kayıt, çıkış ve şifreyle yeniden giriş', async ({ page }) => {
  const email = 'kayit@ogr.ktu.edu.tr'
  await page.goto('/')
  await page.getByRole('button', { name: 'Giriş', exact: true }).click()
  await page.getByRole('button', { name: 'Öğrenci girişi' }).click()
  await page.getByRole('button', { name: /Kayıt olun/ }).click()
  await page.getByLabel('E-posta adresiniz').fill(email)
  await page.getByLabel('Aydınlatma metnini okudum, kabul ediyorum').check()
  await page.getByRole('button', { name: 'Doğrulama kodu gönder' }).click()
  await page.getByLabel('Doğrulama kodu').fill(await sonKod(email))
  await page.getByRole('button', { name: 'Devam' }).click()
  await page.getByLabel('Şifre (en az 8 karakter)').fill(SIFRE)
  await page.getByLabel('Şifre (tekrar)').fill(SIFRE)
  await page.getByRole('button', { name: 'Hesabı oluştur' }).click()
  await expect(page.getByRole('button', { name: 'Çıkış' })).toBeVisible()

  await page.getByRole('button', { name: 'Çıkış' }).click()
  await page.getByRole('button', { name: 'Giriş', exact: true }).click()
  await page.getByRole('button', { name: 'Öğrenci girişi' }).click()
  await page.getByLabel('E-posta adresiniz').fill(email)
  await page.getByLabel('Şifre', { exact: true }).fill('yanlis-sifre-1')
  await page.getByRole('button', { name: 'Giriş yap' }).click()
  await expect(page.locator('.hata')).toContainText('E-posta veya şifre hatalı')
  await page.getByLabel('Şifre', { exact: true }).fill(SIFRE)
  await page.getByRole('button', { name: 'Giriş yap' }).click()
  await expect(page.getByRole('button', { name: 'Çıkış' })).toBeVisible()
})

test('QR okutunca puan alınır, Eko Sayaç ve rozet güncellenir', async ({ page, context, request }) => {
  const yonetici = await hesap(request, YONETICI)
  const kutular = await (await request.get('/api/yonetim/kutular', yetkili(yonetici))).json()
  const kutu = kutular.find((k) => k.ad === KUTU.ad)

  await oturumla(page, await hesap(request, 'qr@ogr.ktu.edu.tr'))
  await context.setGeolocation({ latitude: KUTU.lat + 0.0001, longitude: KUTU.lon, accuracy: 10 })
  await page.goto(`/?qr=${kutu.qr}`)
  const pencere = page.getByRole('dialog')
  await expect(pencere).toContainText(KUTU.ad)
  await pencere.getByRole('button', { name: /artır$/ }).first().click()
  await pencere.getByRole('button', { name: 'Konumumu doğrula ve puanı al' }).click()
  await expect(pencere.getByRole('heading', { name: '+5 puan!' })).toBeVisible()
  await pencere.getByRole('button', { name: 'Tamam' }).click()

  await page.locator('.alt-sekmeler').getByRole('button', { name: 'Eko Sayaç' }).click()
  await expect(page.locator('.eko-kartlar').first()).toContainText('1')
  await page.locator('.alt-sekmeler').getByRole('button', { name: 'Hesabım' }).click()
  await expect(page.locator('.istatistik')).toContainText('5 puan')
  await expect(page.locator('.rozetler li', { hasText: 'İlk Adım' })).toHaveClass(/kazanildi/)
})

test('kutu bildirimi görevli onaylayınca puan verir', async ({ browser, request }) => {
  const ogrToken = await hesap(request, 'bildiren@ogr.ktu.edu.tr')
  const ogr = await browser.newPage()
  await disariyiKes(ogr)
  await oturumla(ogr, ogrToken)
  await ogr.goto('/')
  await ogr.locator(`.leaflet-marker-icon[title="${KUTU.ad}"]`).click()
  await ogr.locator('.kart').getByRole('button', { name: 'Sorun / istek bildir' }).click()
  await ogr.getByLabel('Kutu dolu').check()
  await ogr.getByLabel('Açıklama (isteğe bağlı)').fill('E2E testi')
  await ogr.getByRole('button', { name: 'Bildirimi gönder' }).click()
  await expect(ogr.getByRole('heading', { name: 'Teşekkürler!' })).toBeVisible()

  const yon = await browser.newPage()
  await disariyiKes(yon)
  await oturumla(yon, await hesap(request, YONETICI))
  await yon.goto('/')
  await yon.getByRole('button', { name: 'Yönetim' }).click()
  const bildirim = yon.locator('.bildirim', { hasText: 'E2E testi' })
  await expect(bildirim).toContainText(KUTU.ad)
  await bildirim.getByRole('button', { name: 'Onayla' }).click()
  await expect(bildirim).toHaveCount(0)

  const ben = await (await request.get('/api/ben', yetkili(ogrToken))).json()
  expect(ben.puanlar.map((p) => p.tur)).toContain('bildirim')
})

test('yönetici rol verir, rehber editörü yalnızca rehberi yönetir', async ({ browser, request }) => {
  const editorToken = await hesap(request, 'editor@ogr.ktu.edu.tr')
  const yon = await browser.newPage()
  await disariyiKes(yon)
  await oturumla(yon, await hesap(request, YONETICI))
  await yon.goto('/')
  await yon.getByRole('button', { name: 'Yönetim' }).click()
  await yon.getByRole('button', { name: 'Roller' }).click()
  await yon.getByLabel(/E-posta/).fill('editor@ogr.ktu.edu.tr')
  await yon.getByRole('combobox', { name: 'Rol' }).selectOption('editor')
  await yon.getByRole('button', { name: 'Rolü ver' }).click()
  await expect(yon.getByRole('dialog')).toContainText('editor@ogr.ktu.edu.tr: Öğrenci → Rehber editörü')

  const ed = await browser.newPage()
  await disariyiKes(ed)
  await oturumla(ed, editorToken)
  await ed.goto('/')
  await ed.getByRole('button', { name: 'Yönetim' }).click()
  const panel = ed.getByRole('dialog')
  await expect(panel.getByRole('button', { name: 'Rehber' })).toBeVisible()
  await expect(panel.getByRole('button', { name: 'Kutular' })).toHaveCount(0)
  await expect(panel.getByRole('button', { name: 'Roller' })).toHaveCount(0)
  await expect(panel).not.toContainText('Bildirimler')
})

test('haftalık bilgi yarışması çözülür ve sonuç gösterilir', async ({ page, request }) => {
  await oturumla(page, await hesap(request, 'yarisma@ogr.ktu.edu.tr'))
  await page.goto('/')
  await page.locator('.alt-sekmeler').getByRole('button', { name: 'Hesabım' }).click()
  await page.getByRole('button', { name: 'Haftalık bilgi yarışması' }).click()
  const pencere = page.getByRole('dialog')
  const sorular = pencere.getByRole('combobox')
  await expect(sorular).toHaveCount(5)
  for (const s of await sorular.all()) await s.selectOption({ index: 1 })
  await pencere.getByRole('button', { name: 'Cevapları gönder' }).click()
  await expect(pencere).toContainText(/\d\/5 doğru/)
})

test('telefon ekranında sayfa yana taşmaz', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 })
  for (const sekme of ['Harita', 'Atık Rehberi', 'Eko Sayaç', 'Yarışma']) {
    await page.goto('/')
    await page.locator('.alt-sekmeler').getByRole('button', { name: sekme }).click()
    const tasma = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(tasma, sekme).toBeLessThanOrEqual(0)
  }
})

test('geniş ekranda sayfa bölümleri aynı hizada ortalanır', async ({ page, request }) => {
  await oturumla(page, await hesap(request, 'hiza@ogr.ktu.edu.tr'))
  await page.setViewportSize({ width: 1600, height: 900 })
  await page.goto('/')
  for (const [sekme, beklenen] of [['Atık Rehberi', '.kutu-kartlari'], ['Eko Sayaç', '.esdeger'], ['Hesabım', '.rozetler']]) {
    await page.locator('.alt-sekmeler').getByRole('button', { name: sekme }).click()
    await expect(page.locator(beklenen)).toBeVisible()
    const kayan = await page.locator('.sayfa').evaluate((s) => {
      const orta = s.getBoundingClientRect().left + s.clientWidth / 2
      return [...s.children].filter((e) => {
        const r = e.getBoundingClientRect()
        return r.width && Math.abs(r.left + r.width / 2 - orta) > 2
      }).map((e) => e.className || e.tagName)
    })
    expect(kayan, sekme).toEqual([])
  }
})

test('atığın fotoğrafı gönderilince kutusu gösterilir', async ({ page, request }) => {
  let govde
  // model yanıtı sabit: sunucu tarafı server/api.test.js'te denenir
  await page.route('**/api/gorsel', (r) => {
    if (r.request().method() === 'GET') return r.fulfill({ json: { acik: true } })
    govde = r.request().postDataBuffer()
    return r.fulfill({ json: { ad: 'PET su şişesi', tur: 'plastik', neden: 'İçini boşaltıp ezin, kapağıyla birlikte atın.' } })
  })
  await page.goto('/')
  await page.locator('.alt-sekmeler').getByRole('button', { name: 'Atık Rehberi' }).click()
  await expect(page.getByRole('button', { name: /Fotoğrafla sormak için giriş yap/ })).toBeVisible()

  await oturumla(page, await hesap(request, 'foto@ogr.ktu.edu.tr'))
  await page.reload()
  await page.locator('.alt-sekmeler').getByRole('button', { name: 'Atık Rehberi' }).click()
  await page.locator('.foto-tani input').setInputFiles('web/public/logo.png')
  const sonuc = page.locator('.foto-sonuc')
  await expect(sonuc).toContainText('PET su şişesi')
  await expect(sonuc).toContainText('Sarı Kutu')
  expect(govde.includes('image/jpeg'), 'küçültülüp JPEG olarak gider').toBeTruthy()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: 'test-results/foto.png' })
  await sonuc.getByRole('button', { name: /en yakın plastik kutusunu göster/ }).click()
  await expect(page.locator('.alt-sekmeler [aria-current=page]')).toContainText('Harita')
})

test('ücretsiz tanıma: model telefonda çalışır, fotoğraf sunucuya gitmez', async ({ page }) => {
  const gonderilen = []
  page.on('request', (r) => r.method() === 'POST' && gonderilen.push(r.url()))
  const disari = []
  page.on('request', (r) => /^https?:/.test(r.url()) && !/127\.0\.0\.1|openstreetmap/.test(r.url()) && disari.push(r.url()))
  await page.goto('/')
  await page.locator('.alt-sekmeler').getByRole('button', { name: 'Atık Rehberi' }).click()
  // atiklar.jpg içindeki plastik şişe (4x3 ızgarada 2. resim)
  const png = await page.evaluate(async () => {
    const r = await createImageBitmap(await (await fetch('/atiklar.jpg')).blob())
    const c = document.createElement('canvas')
    c.width = c.height = r.width / 4
    c.getContext('2d').drawImage(r, r.width / 4, 0, c.width, c.width, 0, 0, c.width, c.width)
    return c.toDataURL('image/png').split(',')[1]
  })
  await page.locator('.foto-tani input').setInputFiles({ name: 'sise.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') })
  await expect(page.locator('.foto-sonuc')).toContainText('Sarı Kutu', { timeout: 25_000 })
  expect(gonderilen).toEqual([])
  expect(disari).toEqual([])
})

test('gece modu: cihaz ayarıyla başlar, düğmeyle değişir, hatırlanır; yazılar okunur', async ({ page, request }) => {
  await oturumla(page, await hesap(request, 'gece@ogr.ktu.edu.tr'))
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/')
  const html = page.locator('html')
  await expect(html).toHaveAttribute('data-tema', 'koyu')
  // WCAG AA: normal yazı için en az 4,5:1 (geçişli zeminlerde her durak ayrı denenir)
  const okunmayanlar = () => page.evaluate(() => {
    const oku = (r) => r.match(/[\d.]+/g).map(Number)
    const isik = ([r, g, b]) => [r, g, b].map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0)
    const oran = (a, b) => { const [x, y] = [isik(a), isik(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) }
    const zemin = (e) => {
      for (; e; e = e.parentElement) {
        const s = getComputedStyle(e)
        if (s.backgroundImage.includes('url(')) return []
        const duraklar = s.backgroundImage.match(/rgb\([^)]+\)/g)
        if (duraklar) return duraklar.map(oku)
        const c = oku(s.backgroundColor)
        if (c.length === 3) return [c]
      }
      return [[255, 255, 255]]
    }
    return [...document.querySelectorAll('header *, .alt-sekmeler *, .sayfa *')]
      .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) && e.getBoundingClientRect().width && !e.closest(':disabled'))
      .filter((e) => zemin(e).some((z) => oran(oku(getComputedStyle(e).color), z) < 4.5))
      .map((e) => `${e.className || e.tagName}: ${e.textContent.trim().slice(0, 30)}`)
  })
  for (const tema of ['koyu', 'acik']) {
    await expect(html).toHaveAttribute('data-tema', tema)
    for (const sekme of ['Atık Rehberi', 'Eko Sayaç', 'Hesabım']) {
      await page.locator('.alt-sekmeler').getByRole('button', { name: sekme }).click()
      await expect(page.locator('.sayfa h2')).toHaveText(sekme)
      expect(await okunmayanlar(), `${tema} ${sekme}`).toEqual([])
      expect(await page.locator('.sayfa').evaluate((s) => s.scrollWidth - s.clientWidth), `${tema} ${sekme} taşma`).toBeLessThanOrEqual(0)
    }
    if (tema === 'koyu') await page.getByRole('button', { name: 'Gündüz moduna geç' }).click()
  }
  await page.reload()
  await expect(html).toHaveAttribute('data-tema', 'acik')
})
