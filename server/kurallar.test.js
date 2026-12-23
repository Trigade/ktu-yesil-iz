import { test } from 'node:test'
import assert from 'node:assert/strict'
import { BILGI_SORULARI } from './quiz-sorulari.js'
import { epostaKontrol, etkinRol, izinler, kodBeklemeDk, trGunBasi, trHaftaBasi, trAyBasi } from './kurallar.js'

test('yalnızca KTÜ modu açıkken yalnızca KTÜ e-postaları kabul edilir', () => {
  const ktuEpostasi = (e) => epostaKontrol(e, true)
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

test('varsayılan modda her geçerli e-posta kabul edilir', () => {
  assert.equal(epostaKontrol(' Ali@Gmail.com '), 'ali@gmail.com')
  assert.equal(epostaKontrol('a.b+c@ogr.ktu.edu.tr'), 'a.b+c@ogr.ktu.edu.tr')
  assert.equal(epostaKontrol('a@localhost'), null, 'alan adında nokta olmalı')
  assert.equal(epostaKontrol('a@b@gmail.com'), null)
  assert.equal(epostaKontrol('alé@gmail.com'), null, 'ASCII dışı harf yok')
  assert.equal(epostaKontrol('a@gmaıl.com'), null, 'alan adında da ASCII')
  assert.equal(epostaKontrol('ali@gmail..com'), null)
})

test('roller: izinler ve sabit yönetici', () => {
  process.env.YONETICILER = 'yonetici@ktu.edu.tr'
  assert.deepEqual(izinler('ogrenci'), [])
  assert.deepEqual(izinler('editor'), ['rehber'])
  assert.deepEqual(izinler('gorevli'), ['rehber', 'bildirim', 'kutu'])
  assert.deepEqual(izinler('yonetici'), ['rehber', 'bildirim', 'kutu', 'rol'])
  assert.equal(etkinRol('yonetici@ktu.edu.tr', 'ogrenci'), 'yonetici', 'ortam değişkeni veritabanındaki rolü ezer')
  assert.equal(etkinRol('biri@ktu.edu.tr', 'uydurma'), 'ogrenci')
  delete process.env.YONETICILER
})

test('bilgi soruları biçimi', () => {
  assert.ok(BILGI_SORULARI.length >= 30)
  assert.equal(new Set(BILGI_SORULARI.map((s) => s.soru)).size, BILGI_SORULARI.length, 'aynı soru iki kez yok')
  for (const s of BILGI_SORULARI) {
    assert.ok(s.secenekler.length >= 3 && s.secenekler.length <= 4, s.soru)
    assert.equal(new Set(s.secenekler).size, s.secenekler.length, s.soru)
    assert.ok(Number.isInteger(s.dogru) && s.dogru >= 0 && s.dogru < s.secenekler.length, s.soru)
    assert.ok(s.aciklama, s.soru)
  }
})
