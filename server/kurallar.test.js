import { test } from 'node:test'
import assert from 'node:assert/strict'
import { kodBeklemeDk, ktuEpostasi, trGunBasi, trHaftaBasi, trAyBasi } from './kurallar.js'

test('yalnızca KTÜ e-postaları kabul edilir', () => {
  assert.equal(ktuEpostasi(' Ali.Veli@OGR.ktu.edu.tr '), 'ali.veli@ogr.ktu.edu.tr')
  assert.equal(ktuEpostasi('hoca@ktu.edu.tr'), 'hoca@ktu.edu.tr')
  assert.equal(ktuEpostasi('a@sahte-ktu.edu.tr'), null)
  assert.equal(ktuEpostasi('a@ktu.edu.tr.evil.com'), null)
  assert.equal(ktuEpostasi('a@b@ktu.edu.tr'), null)
  assert.equal(ktuEpostasi('@ktu.edu.tr'), null)
  assert.equal(ktuEpostasi('alé@ktu.edu.tr'), null, 'ASCII dışı harf yok')
  assert.equal(ktuEpostasi('ali veli@ktu.edu.tr'), null)
})

test('Türkiye günü, haftası ve ayı UTC+3 ile hesaplanır', () => {
  // 2026-11-04 Çarşamba 22:30 UTC = Türkiye'de 5 Kasım Perşembe 01:30
  const t = new Date('2026-11-04T22:30:00Z')
  assert.equal(trGunBasi(t).toISOString(), '2026-11-04T21:00:00.000Z')
  assert.equal(trHaftaBasi(t).toISOString(), '2026-11-01T21:00:00.000Z') // 2 Kasım Pazartesi 00:00 TR
  assert.equal(trAyBasi(t).toISOString(), '2026-10-31T21:00:00.000Z')
  // Pazartesi sabahı kendi haftasının başı
  assert.equal(trHaftaBasi(new Date('2026-11-02T06:00:00Z')).toISOString(), '2026-11-01T21:00:00.000Z')
})

test('tekrar kod bekleme süresi Fibonacci ile büyür', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map(kodBeklemeDk), [0, 1, 2, 3, 5, 8, 13])
})
