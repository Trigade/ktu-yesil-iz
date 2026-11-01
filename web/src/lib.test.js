import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalize, araRehber, mesafe, enYakin } from './lib.js'

test('normalize Türkçe karakterleri ve büyük harfi eşitler', () => {
  assert.equal(normalize('Cips POŞETİ'), 'cips poseti')
  assert.equal(normalize('Iğdır'), 'igdir')
})

test('araRehber eş anlamlılarda da arar', () => {
  const kayitlar = [{ ad: 'Termal fiş', es_anlamlilar: 'market fişi, fatura' }, { ad: 'Pil', es_anlamlilar: '' }]
  assert.deepEqual(araRehber(kayitlar, 'fatura').map((k) => k.ad), ['Termal fiş'])
  assert.deepEqual(araRehber(kayitlar, 'fis').map((k) => k.ad), ['Termal fiş'])
  assert.deepEqual(araRehber(kayitlar, '  '), [])
})

test('mesafe: 0.001° enlem ≈ 111 m', () => {
  const m = mesafe({ lat: 41, lon: 39.77 }, { lat: 41.001, lon: 39.77 })
  assert.ok(Math.abs(m - 111) < 1, m)
})

test('enYakin en kısa mesafeli kutuyu seçer', () => {
  const kutular = [{ id: 'uzak', konum: { lat: 41.01, lon: 39.77 } }, { id: 'yakin', konum: { lat: 41.001, lon: 39.77 } }]
  assert.equal(enYakin(kutular, { lat: 41, lon: 39.77 }).kutu.id, 'yakin')
  assert.equal(enYakin([], { lat: 41, lon: 39.77 }), null)
})
