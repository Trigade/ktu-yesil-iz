// Uygulama içi QR tarayıcı: telefon ekranında kamera açılır, kutu etiketi okunur, puan alınır
import { expect, test } from '@playwright/test'
import { KAMERA, KAMERA_KUTU, disariyiKes, hesap, oturumla } from './yardim.js'

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  permissions: ['geolocation', 'camera'],
  launchOptions: { args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${KAMERA}`] },
})

test('QR okut düğmesiyle kamera açılır, etiket okunur ve puan alınır', async ({ page, context, request }) => {
  await disariyiKes(page)
  await oturumla(page, await hesap(request, 'tarayici@ogr.ktu.edu.tr'))
  await context.setGeolocation({ latitude: KAMERA_KUTU.lat + 0.0001, longitude: KAMERA_KUTU.lon, accuracy: 10 })
  await page.goto('/')
  await page.getByRole('button', { name: 'QR okut' }).tap()
  const pencere = page.getByRole('dialog')
  await expect(pencere.getByRole('heading', { name: KAMERA_KUTU.ad })).toBeVisible({ timeout: 15_000 })

  // uzun atık listesinde onay düğmesi kaydırmadan görünür; mendiller gri bölmeli ünitede listelenir
  await expect(pencere.getByText('Islak mendil')).toBeVisible()
  const onay = pencere.getByRole('button', { name: 'Konumumu doğrula ve puanı al' })
  await expect(onay).toBeInViewport()
  await pencere.getByRole('button', { name: 'Islak mendil artır' }).tap()
  await onay.tap()
  await expect(pencere.getByRole('heading', { name: '+5 puan!' })).toBeVisible()
})
