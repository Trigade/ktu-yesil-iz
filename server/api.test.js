// Uçtan uca API testi: ayrı bir test veritabanını sıfırdan kurar. Çalıştırma: npm run test:api (MySQL açık olmalı)
import { createServer } from 'node:http'
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import mysql from 'mysql2/promise'

const TEST_DB = `${process.env.DB_NAME || 'yesiliz'}_test`
const kok = await mysql.createConnection({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
})
await kok.query(`DROP DATABASE IF EXISTS \`${TEST_DB}\``)
await kok.query(`CREATE DATABASE \`${TEST_DB}\` CHARACTER SET utf8mb4`)
process.env.DB_NAME = TEST_DB
process.env.GOREVLILER = 'gorevli@ktu.edu.tr'
delete process.env.SMTP_HOST
delete process.env.ANTHROPIC_API_KEY
let modelYaniti
const modelIstekleri = []
const sahteModel = createServer(async (req, res) => {
  let govde = ''
  for await (const parca of req) govde += parca
  modelIstekleri.push(JSON.parse(govde))
  res.writeHead(modelYaniti.status ?? 200, { 'content-type': 'application/json' }).end(JSON.stringify(modelYaniti))
}).listen(0)
process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${sahteModel.address().port}`

const { app } = await import('./app.js')
const { db, tablolariKur, rehberYukle, rehberTurleriV2, rehberHepsiDogrulandi, rehberEkYukle, gercekKutularYukle } = await import('./db.js')
const { gidenler } = await import('./eposta.js')
const { BILGI_SORULARI } = await import('./quiz-sorulari.js')

let sunucu, adres
before(async () => {
  await tablolariKur()
  sunucu = app.listen(0)
  adres = `http://127.0.0.1:${sunucu.address().port}`
})
after(async () => {
  sunucu.close()
  sahteModel.close()
  await db.end()
  await kok.query(`DROP DATABASE \`${TEST_DB}\``)
  await kok.end()
})

async function istek(yol, { method = 'GET', body, token, form } = {}) {
  const headers = {}
  if (token) headers.authorization = `Bearer ${token}`
  if (body) headers['content-type'] = 'application/json'
  const r = await fetch(adres + yol, { method, headers, body: form ?? (body && JSON.stringify(body)) })
  const tip = r.headers.get('content-type') || ''
  return { s: r.status, o: tip.includes('json') ? await r.json() : await r.arrayBuffer(), tip }
}

const SIFRE = 'gizli-sifre-1'
async function girisYap(email) {
  assert.equal((await istek('/api/giris/kod', { method: 'POST', body: { email, kvkk: true } })).s, 200)
  const kod = gidenler.at(-1).text.match(/kodunuz: (\d+)/)[1]
  const { s, o } = await istek('/api/giris/dogrula', { method: 'POST', body: { email, kod, sifre: SIFRE } })
  assert.equal(s, 200)
  return o
}

const yakin = (k) => ({ lat: k.lat + 0.0001, lon: k.lon, dogruluk: 20 })

test('API kuralları', async (t) => {
  let ogr, gorevli, kutular
  const qr = []

  await t.test('giriş', async () => {
    // şimdilik her e-posta kabul; SADECE_KTU=1 iken yalnızca KTÜ
    assert.equal((await istek('/api/giris/kod', { method: 'POST', body: { email: 'disari@gmail.com', kvkk: true } })).s, 200)
    process.env.SADECE_KTU = '1'
    const ktuDisi = await istek('/api/giris/kod', { method: 'POST', body: { email: 'a@gmail.com', kvkk: true } })
    delete process.env.SADECE_KTU
    assert.equal(ktuDisi.s, 400)
    assert.match(ktuDisi.o.message, /ktu\.edu\.tr/)
    const yeni = await istek('/api/giris/kod', { method: 'POST', body: { email: 'yeni@ogr.ktu.edu.tr' } })
    assert.equal(yeni.s, 400, 'yeni hesap KVKK onayı olmadan açılamaz')
    await istek('/api/giris/kod', { method: 'POST', body: { email: 'kod@ogr.ktu.edu.tr', kvkk: true } })
    for (let i = 0; i < 5; i++) await istek('/api/giris/dogrula', { method: 'POST', body: { email: 'kod@ogr.ktu.edu.tr', kod: '000000', sifre: SIFRE } })
    const gercek = gidenler.at(-1).text.match(/kodunuz: (\d+)/)[1]
    const kilitli = await istek('/api/giris/dogrula', { method: 'POST', body: { email: 'kod@ogr.ktu.edu.tr', kod: gercek, sifre: SIFRE } })
    assert.equal(kilitli.s, 400, '5 yanlış denemeden sonra doğru kod da kabul edilmez')
    // aynı anda gönderilen tahminler de 5 hakkı aşamaz
    await istek('/api/giris/kod', { method: 'POST', body: { email: 'paralel@ogr.ktu.edu.tr', kvkk: true } })
    const paralelKod = gidenler.at(-1).text.match(/kodunuz: (\d+)/)[1]
    const yanlisKod = paralelKod === '000000' ? '111111' : '000000'
    await Promise.all(Array.from({ length: 10 }, () => istek('/api/giris/dogrula', { method: 'POST', body: { email: 'paralel@ogr.ktu.edu.tr', kod: yanlisKod, sifre: SIFRE } })))
    const [[{ deneme }]] = await db.query("SELECT deneme FROM giris_kodlari WHERE email = 'paralel@ogr.ktu.edu.tr'")
    assert.equal(deneme, 5)
    assert.equal((await istek('/api/giris/dogrula', { method: 'POST', body: { email: 'paralel@ogr.ktu.edu.tr', kod: paralelKod, sifre: SIFRE } })).s, 400)
    assert.equal((await istek('/api/giris/kod', { method: 'POST', body: { email: 'alé@ktu.edu.tr', kvkk: true } })).s, 400, 'ASCII dışı e-posta')

    // tekrar kod: 1, 2, 3, 5, 8 dk bekleme, 24 saatte en çok 6 kod
    const tekrar = () => istek('/api/giris/kod', { method: 'POST', body: { email: 'tekrar@ogr.ktu.edu.tr', kvkk: true } })
    const geriAl = (dk) => db.query(`UPDATE giris_kodlari SET created = created - INTERVAL ${dk} MINUTE WHERE email = 'tekrar@ogr.ktu.edu.tr'`)
    const ilk = await tekrar()
    assert.deepEqual(ilk.o, { ok: true, bekle: 60 })
    const erken = await tekrar()
    assert.equal(erken.s, 429)
    assert.ok(erken.o.bekle > 50 && erken.o.bekle <= 60, 'kalan saniye döner')
    for (const [dk, sonraki] of [[1, 120], [2, 180], [3, 300], [5, 480]]) {
      await geriAl(dk)
      assert.equal((await tekrar()).o.bekle, sonraki)
    }
    await geriAl(8)
    assert.equal((await tekrar()).s, 200, '6. kod')
    await geriAl(60)
    assert.equal((await tekrar()).s, 429, '24 saatte 7. kod yok')
    // site geneli günlük sınır (varsayılan 300)
    const [[gun]] = await db.query('SELECT gun, n FROM eposta_sayaci')
    await db.query('UPDATE eposta_sayaci SET n = 300')
    assert.equal((await istek('/api/giris/kod', { method: 'POST', body: { email: 'kota@ogr.ktu.edu.tr', kvkk: true } })).s, 429)
    // yeni kayıtlar kotanın %70'inde durur, kayıtlı kullanıcının şifre yenilemesi devam eder
    await db.query('UPDATE eposta_sayaci SET n = 210')
    for (let i = 0; i < 3; i++) assert.equal((await istek('/api/giris/kod', { method: 'POST', body: { email: 'kota@ogr.ktu.edu.tr', kvkk: true } })).s, 429)
    const [[{ n: kota }]] = await db.query('SELECT n FROM eposta_sayaci')
    assert.equal(kota, 210, 'reddedilen istek sayacı artırmaz')
    await db.query("INSERT INTO kullanicilar (email, kvkk_onay) VALUES ('kayitli@ogr.ktu.edu.tr', NOW())")
    assert.equal((await istek('/api/giris/kod', { method: 'POST', body: { email: 'kayitli@ogr.ktu.edu.tr' } })).s, 200)
    await db.query('UPDATE eposta_sayaci SET n = ?', [gun.n])

    const [[{ n }]] = await db.query("SELECT COUNT(*) n FROM kullanicilar WHERE email = 'kod@ogr.ktu.edu.tr'")
    assert.equal(n, 0, 'kod doğrulanmadan hesap açılmaz')

    ogr = await girisYap('ogrenci@ogr.ktu.edu.tr')
    gorevli = await girisYap('gorevli@ktu.edu.tr')
    assert.equal(ogr.kullanici.rol, 'ogrenci')
    assert.deepEqual(ogr.kullanici.izinler, [])
    assert.equal(gorevli.kullanici.rol, 'yonetici', 'GOREVLILER (eski ad) sabit yönetici sayılır')
    assert.equal((await istek('/api/ben', { token: 'yanlis' })).s, 401)

    // şifreyle giriş; kısa şifre kod hakkı harcamaz
    const sifreyle = (email, sifre) => istek('/api/giris/sifre', { method: 'POST', body: { email, sifre } })
    assert.equal((await sifreyle('ogrenci@ogr.ktu.edu.tr', SIFRE)).s, 200)
    assert.equal((await sifreyle('ogrenci@ogr.ktu.edu.tr', 'yanlis-sifre')).s, 400)
    assert.equal((await sifreyle('kimse@ogr.ktu.edu.tr', SIFRE)).s, 400)
    await istek('/api/giris/kod', { method: 'POST', body: { email: 'ogrenci@ogr.ktu.edu.tr' } })
    const yenileKod = gidenler.at(-1).text.match(/kodunuz: (\d+)/)[1]
    assert.equal((await istek('/api/giris/dogrula', { method: 'POST', body: { email: 'ogrenci@ogr.ktu.edu.tr', kod: yenileKod, sifre: 'kisa' } })).s, 400)
    const yenile = await istek('/api/giris/dogrula', { method: 'POST', body: { email: 'ogrenci@ogr.ktu.edu.tr', kod: yenileKod, sifre: 'yeni-sifre-2' } })
    assert.equal(yenile.s, 200, 'şifremi unuttum: kod ile yeni şifre')
    assert.equal((await istek('/api/ben', { token: ogr.token })).s, 401, 'şifre yenilenince eski oturum kapanır')
    ogr = yenile.o
    assert.equal((await sifreyle('ogrenci@ogr.ktu.edu.tr', SIFRE)).s, 400)
    assert.equal((await sifreyle('ogrenci@ogr.ktu.edu.tr', 'yeni-sifre-2')).s, 200)

    // başarılı girişler sayılmaz; 10 yanlış şifre hesabı kilitler, kodla şifre yenileme kilidi açar
    await girisYap('kilit@ogr.ktu.edu.tr')
    for (let i = 0; i < 12; i++) assert.equal((await sifreyle('kilit@ogr.ktu.edu.tr', SIFRE)).s, 200)
    for (let i = 0; i < 10; i++) await sifreyle('kilit@ogr.ktu.edu.tr', 'yanlis-sifre')
    assert.equal((await sifreyle('kilit@ogr.ktu.edu.tr', SIFRE)).s, 429)
    await girisYap('kilit@ogr.ktu.edu.tr')
    assert.equal((await sifreyle('kilit@ogr.ktu.edu.tr', SIFRE)).s, 200)
    // aynı anda gönderilen yanlış şifreler de 10 hakkı aşamaz
    await girisYap('paralel2@ogr.ktu.edu.tr')
    const sonuc = await Promise.all(Array.from({ length: 15 }, () => sifreyle('paralel2@ogr.ktu.edu.tr', 'yanlis-sifre')))
    assert.equal(sonuc.filter((r) => r.s === 400).length, 10)
    assert.equal((await sifreyle('paralel2@ogr.ktu.edu.tr', SIFRE)).s, 429)
  })

  await t.test('yönetim: kutu ve rehber', async () => {
    // gerçek envanter açılışta bir kez yüklenir; aynı koordinattaki kutular üst üste binmez
    const gercek = (await istek('/api/kutular')).o
    assert.equal(gercek.length, 55)
    assert.equal(new Set(gercek.map((k) => `${k.konum.lat},${k.konum.lon}`)).size, 55)
    assert.ok(gercek.every((k) => k.turler.length && k.tarif))
    assert.equal(await gercekKutularYukle(), 0)
    // canlıdaki eski kurulum: krokiden kalan test kutuları silinir, görevlinin girdiği gerçek kutu varsa envanter eklenmez
    await db.query('DELETE FROM kutular')
    await db.query("INSERT INTO kutular (ad, lat, lon, turler, test, qr) VALUES ('Test', 41, 39, 'kagit', 1, 'testtesttest'), ('Elle', 41, 39, 'cam', 0, 'elleelleelle')")
    await db.query("DELETE FROM kurulum WHERE anahtar = 'gercek_kutular'")
    assert.equal(await gercekKutularYukle(), 0)
    assert.deepEqual((await istek('/api/kutular')).o.map((k) => k.ad), ['Elle'])
    await db.query('DELETE FROM kutular')
    // canlıdaki eski kurulum: eski türdeki rehber kayıtları bir kez güncellenir
    await db.query("DELETE FROM kurulum WHERE anahtar = 'rehber_turler_v2'")
    await db.query('UPDATE rehber SET dogrulandi = 0')
    await db.query("UPDATE rehber SET kutu = 'ozel' WHERE kutu IN ('ilac', 'atik_yag', 'tekstil')")
    await db.query("UPDATE rehber SET kutu = 'genel' WHERE kutu = 'organik'")
    await db.query("UPDATE rehber SET dogrulandi = 1 WHERE ad = 'Kızartma yağı'")
    assert.ok((await rehberTurleriV2()) > 100)
    const [[{ tur: dogrulanan }]] = await db.query("SELECT kutu tur FROM rehber WHERE ad = 'Kızartma yağı'")
    assert.equal(dogrulanan, 'ozel', 'doğrulanmış kayda dokunulmaz')
    await db.query("UPDATE rehber SET dogrulandi = 0 WHERE ad = 'Kızartma yağı'")
    const [[{ tur: ilac }]] = await db.query("SELECT kutu tur FROM rehber WHERE ad = 'Antibiyotik'")
    assert.equal(ilac, 'ilac')

    const kutu = { ad: 'Fen A Blok', lat: 40.9953, lon: 39.7745, turler: ['plastik', 'kagit'], tarif: 'Giriş' }
    assert.equal((await istek('/api/yonetim/kutular', { method: 'POST', body: kutu, token: ogr.token })).s, 403)
    assert.equal((await istek('/api/yonetim/kutular', { method: 'POST', body: { ...kutu, turler: ['uydurma'] }, token: gorevli.token })).s, 400)
    for (let i = 0; i < 6; i++)
      await istek('/api/yonetim/kutular', { method: 'POST', body: { ...kutu, ad: `Kutu ${i}`, lat: kutu.lat + i * 0.001 }, token: gorevli.token })
    const { o } = await istek('/api/yonetim/kutular', { token: gorevli.token })
    assert.equal(o.length, 6)
    o.forEach((k) => qr.push(k.qr))
    kutular = (await istek('/api/kutular')).o
    assert.equal(kutular.length, 6)
    assert.equal(kutular[0].qr, undefined, 'herkese açık listede QR kodu yok')

    await istek(`/api/yonetim/kutular/${kutular[5].id}`, { method: 'PATCH', body: { ...kutu, pasif: true }, token: gorevli.token })
    assert.equal((await istek('/api/kutular')).o.length, 5, 'pasif kutu haritada görünmez')

    const hazir = (await istek('/api/rehber')).o
    assert.ok(hazir.length >= 1000, 'hazır rehber boş veritabanına yüklenir')
    // tek seferlik toplu doğrulama: canlıdaki mevcut kayıtların hepsi doğrulanmış olur
    await db.query("DELETE FROM kurulum WHERE anahtar = 'rehber_dogrulandi'")
    assert.equal(await rehberHepsiDogrulandi(), hazir.length)
    assert.equal(await rehberHepsiDogrulandi(), 0)
    assert.ok((await istek('/api/rehber')).o.every((r) => r.dogrulandi))
    // rehber eki: açılışta bir kez eklendi; canlıdaki eski rehberde yalnızca olmayan adlar doğrulanmış olarak eklenir
    assert.ok(hazir.length >= 1500, 'temel rehber + ek')
    assert.ok(hazir.some((r) => r.ad === 'Hamsi konservesi kutusu' && r.kutu === 'metal'))
    await db.query("DELETE FROM rehber WHERE ad IN ('Hamsi konservesi kutusu', 'Kullanılmış petri kabı')")
    await db.query("UPDATE rehber SET dogrulandi = 0 WHERE ad = 'Tiner'")
    await db.query("DELETE FROM kurulum WHERE anahtar = 'rehber_ek_1'")
    assert.equal(await rehberEkYukle(), 2)
    const [[tiner]] = await db.query("SELECT dogrulandi FROM rehber WHERE ad = 'Tiner'")
    assert.equal(tiner.dogrulandi, 0, 'var olan kayda dokunulmaz')
    assert.equal(await rehberYukle(), 0, 'dolu rehbere tekrar yüklenmez')
    await db.query('DELETE FROM rehber')
    for (const ad of ['Pil', 'Cam şişe', 'Termal fiş'])
      await istek('/api/yonetim/rehber', { method: 'POST', body: { ad, kutu: ad === 'Pil' ? 'pil' : 'genel', dogrulandi: true }, token: gorevli.token })
    assert.equal((await istek('/api/rehber')).o.length, 3)
  })

  await t.test('QR puanı', async () => {
    const k = (i) => kutular[i].konum
    assert.equal((await istek('/api/qr', { method: 'POST', body: { kod: qr[0], ...yakin(k(0)) } })).s, 401)
    assert.equal((await istek('/api/qr', { method: 'POST', body: { kod: 'yanlis', ...yakin(k(0)) }, token: ogr.token })).s, 404)
    const uzak = await istek('/api/qr', { method: 'POST', body: { kod: qr[0], lat: k(0).lat + 0.01, lon: k(0).lon, dogruluk: 10 }, token: ogr.token })
    assert.equal(uzak.s, 400)
    assert.match(uzak.o.message, /yakın değilsiniz/)
    assert.equal((await istek('/api/qr', { method: 'POST', body: { kod: qr[0], ...yakin(k(0)), dogruluk: 300 }, token: ogr.token })).s, 400)
    assert.deepEqual((await istek(`/api/qr/${qr[0]}`, { token: ogr.token })).o, { ad: 'Kutu 0', turler: ['plastik', 'kagit'] })
    // Eko Sayaç: kutuya uymayan ya da 10'dan fazla atık reddedilir ve QR hakkı harcanmaz
    for (const atiklar of [{ cam_sise: 1 }, { pet: 11 }, { pet: 1.5 }, { uydurma: 1 }, ['pet']]) {
      assert.equal((await istek('/api/qr', { method: 'POST', body: { kod: qr[0], ...yakin(k(0)), atiklar }, token: ogr.token })).s, 400)
    }
    const ok = await istek('/api/qr', { method: 'POST', body: { kod: qr[0], ...yakin(k(0)), atiklar: { pet: 2, kagit: 1 } }, token: ogr.token })
    assert.equal(ok.s, 200)
    assert.deepEqual({ ...ok.o, eko: undefined }, { puan: 5, kutu: 'Kutu 0', bugun: 1, eko: undefined })
    assert.equal(ok.o.eko.adet, 3)
    assert.ok(Math.abs(ok.o.eko.su - 7.3) < 1e-9)
    const eko = (await istek('/api/eko', { token: ogr.token })).o
    assert.equal(eko.ben.adet, 3)
    assert.equal(eko.kampus.adet, 3)
    assert.equal((await istek('/api/eko')).o.ben, null, 'girişsiz yalnızca kampüs toplamı')
    assert.equal((await istek('/api/qr', { method: 'POST', body: { kod: qr[0], ...yakin(k(0)) }, token: ogr.token })).s, 400, 'aynı kutu aynı gün')
    // aynı anda gelen istekler sınırı aşmamalı
    const sonuclar = await Promise.all(
      [1, 2, 3, 4].map((i) => istek('/api/qr', { method: 'POST', body: { kod: qr[i], ...yakin(k(i)) }, token: ogr.token })),
    )
    assert.equal(sonuclar.filter((r) => r.s === 200).length, 2, 'günde en çok 3 kutu')
    assert.equal(sonuclar.filter((r) => r.s === 429).length, 2)
  })

  await t.test('fakülte ve lig', async () => {
    assert.equal((await istek('/api/ben', { method: 'PATCH', body: { fakulte: 'uydurma' }, token: ogr.token })).s, 400)
    assert.equal((await istek('/api/ben', { method: 'PATCH', body: { fakulte: 'fen' }, token: ogr.token })).s, 200)
    assert.equal((await istek('/api/ben', { method: 'PATCH', body: { fakulte: 'tip' }, token: ogr.token })).s, 400, 'fakülte değiştirilemez')
    assert.deepEqual((await istek('/api/lig')).o, [{ id: 'fen', puan: 15, kisi: 1 }])
    const ben = (await istek('/api/ben', { token: ogr.token })).o
    assert.equal(ben.puanlar.length, 3)
    assert.equal(ben.buAy, 15)
    assert.equal((await istek('/api/ben', { token: gorevli.token })).o.puanlar.length, 0, 'başkasının puanı görünmez')
  })

  await t.test('bildirim ve onay puanı', async () => {
    const form = new FormData()
    form.set('kutu', kutular[1].id)
    form.set('tur', 'dolu')
    form.set('foto', new Blob([Buffer.from('ffd8ffe0', 'hex')], { type: 'image/jpeg' }), 'foto.jpg')
    assert.equal((await istek('/api/bildirimler', { method: 'POST', form, token: ogr.token })).s, 200)
    assert.equal((await istek('/api/bildirimler', { method: 'POST', form, token: gorevli.token })).s, 400, 'bekleyen aynı sorun')
    assert.equal((await istek('/api/bildirimler', { token: ogr.token })).s, 403)
    const liste = (await istek('/api/bildirimler?durum=', { token: gorevli.token })).o
    assert.equal(liste.length, 1)
    assert.equal(liste[0].foto, true)
    assert.equal((await istek(`/api/bildirimler/${liste[0].id}/foto`, { token: ogr.token })).s, 403, 'fotoğrafı yalnızca görevli görür')
    const foto = await istek(`/api/bildirimler/${liste[0].id}/foto`, { token: gorevli.token })
    assert.equal(foto.tip, 'image/jpeg')
    assert.equal((await istek(`/api/bildirimler/${liste[0].id}`, { method: 'PATCH', body: { durum: 'onaylandi' }, token: ogr.token })).s, 403)
    for (const durum of ['onaylandi', 'reddedildi', 'onaylandi'])
      await istek(`/api/bildirimler/${liste[0].id}`, { method: 'PATCH', body: { durum }, token: gorevli.token })
    const ben = (await istek('/api/ben', { token: ogr.token })).o
    assert.deepEqual(ben.puanlar.filter((p) => p.tur === 'bildirim').map((p) => p.puan), [10], 'yeniden onay ikinci puan vermez')
    assert.ok(ben.kullanici.uyelik, 'üyelik tarihi döner')

    // kullanıcı yalnızca kendi bildirimlerini görür; fotoğrafın kendisi dönmez
    const istekForm = new FormData()
    istekForm.set('kutu', kutular[2].id)
    istekForm.set('tur', 'istek')
    istekForm.set('aciklama', 'Buraya cam kutusu da konsun')
    assert.equal((await istek('/api/bildirimler', { method: 'POST', form: istekForm, token: ogr.token })).s, 200)
    const benim = (await istek('/api/ben/bildirimler', { token: ogr.token })).o
    assert.deepEqual(benim.map((b) => [b.tur, b.durum, b.foto]), [['istek', '', false], ['dolu', 'onaylandi', true]])
    assert.equal(benim[1].kutu, kutular[1].ad)
    assert.ok(!JSON.stringify(benim).includes('ffd8'), 'fotoğraf verisi yok')
    assert.equal((await istek('/api/ben/bildirimler', { token: gorevli.token })).o.length, 0, 'başkasının bildirimi görünmez')

    // görevli kendi bildirimini onaylayıp kendine puan yazamaz
    const kendiForm = new FormData()
    kendiForm.set('kutu', kutular[3].id)
    kendiForm.set('tur', 'hasarli')
    assert.equal((await istek('/api/bildirimler', { method: 'POST', form: kendiForm, token: gorevli.token })).s, 200)
    const kendi = (await istek('/api/bildirimler?durum=', { token: gorevli.token })).o.find((b) => b.tur === 'hasarli')
    assert.equal((await istek(`/api/bildirimler/${kendi.id}`, { method: 'PATCH', body: { durum: 'onaylandi' }, token: gorevli.token })).s, 403)
    assert.equal((await istek('/api/bildirimler/999999', { method: 'PATCH', body: { durum: 'onaylandi' }, token: gorevli.token })).s, 404)
    assert.ok(!(await istek('/api/ben', { token: gorevli.token })).o.puanlar.some((p) => p.tur === 'bildirim'))
    assert.equal((await istek('/api/ben/bildirimler')).s, 401)
  })

  await t.test('bilgi yarışması', async () => {
    const { sorular, imza } = (await istek('/api/quiz', { token: ogr.token })).o
    assert.equal(sorular.length, 5, '3 rehber + 2 bilgi sorusu')
    for (let i = 0; i < 3; i++)
      assert.deepEqual((await istek('/api/quiz', { token: ogr.token })).o, { sorular, imza }, 'yeniden açınca aynı set (set değiştirilemez)')
    const bilgi = sorular.filter((s) => s.soru)
    assert.equal(bilgi.length, 2)
    assert.ok(sorular.every((s) => s.kutu === undefined && s.dogru === undefined), 'cevap soruyla gelmez')
    assert.equal((await istek('/api/quiz', { method: 'POST', body: { cevaplar: { [sorular[0].id]: 'pil' }, imza }, token: ogr.token })).s, 400)
    // rehber: 'genel' 3 sorudan 2'sinde doğru (Pil hariç); bilgi: biri doğru biri yanlış
    const dogruCevap = (s) => String(BILGI_SORULARI[s.id.slice(1)].dogru)
    const cevaplar = Object.fromEntries(sorular.map((s) => [s.id, s.soru ? '' : 'genel']))
    cevaplar[bilgi[0].id] = dogruCevap(bilgi[0])
    cevaplar[bilgi[1].id] = String((Number(dogruCevap(bilgi[1])) + 1) % bilgi[1].secenekler.length)
    const sahte = { ...cevaplar, b9999: '0' }
    delete sahte[bilgi[0].id]
    assert.equal((await istek('/api/quiz', { method: 'POST', body: { cevaplar: sahte, imza }, token: ogr.token })).s, 400, 'olmayan bilgi sorusu')
    // soru seti sunucunun verdiği set olmalı: kendi seçtiği sorular ya da başkasının imzası geçmez
    const secme = { ...cevaplar, b0: '0', b1: '0' }
    delete secme[bilgi[0].id]
    delete secme[bilgi[1].id]
    assert.equal((await istek('/api/quiz', { method: 'POST', body: { cevaplar: secme, imza }, token: ogr.token })).s, 400, 'kendi seçtiği sorular')
    assert.equal((await istek('/api/quiz', { method: 'POST', body: { cevaplar }, token: ogr.token })).s, 400, 'imzasız')
    assert.equal((await istek('/api/quiz', { method: 'POST', body: { cevaplar, imza }, token: gorevli.token })).s, 400, 'başkasının seti')
    const ilk = (await istek('/api/quiz', { method: 'POST', body: { cevaplar, imza }, token: ogr.token })).o
    assert.equal(ilk.dogru, 3)
    assert.equal(ilk.puan, 6)
    assert.equal(ilk.dogrular[bilgi[1].id], dogruCevap(bilgi[1]))
    assert.ok(ilk.aciklamalar[bilgi[0].id])
    const ikinci = (await istek('/api/quiz', { method: 'POST', body: { cevaplar, imza }, token: ogr.token })).o
    assert.equal(ikinci.tekrar, true, 'haftada bir puan')
    assert.equal(ikinci.puan, 0)
  })

  await t.test('roller', async () => {
    const yetkili = await girisYap('yetkili@ogr.ktu.edu.tr')
    const rolVer = (email, rol, token = gorevli.token) => istek('/api/yonetim/roller', { method: 'PUT', body: { email, rol }, token })
    const rehberEkle = () => istek('/api/yonetim/rehber', { method: 'POST', body: { ad: `Deneme ${Math.random()}`, kutu: 'genel' }, token: yetkili.token })

    assert.equal((await rolVer('yetkili@ogr.ktu.edu.tr', 'editor', ogr.token)).s, 403, 'öğrenci rol veremez')
    assert.equal((await rolVer('yok@ogr.ktu.edu.tr', 'editor')).s, 404, 'kayıtsız kişiye rol verilmez')
    assert.equal((await rolVer('yetkili@ogr.ktu.edu.tr', 'yonetici')).s, 400, 'panelden yönetici yapılamaz')
    assert.equal((await rolVer('gorevli@ktu.edu.tr', 'ogrenci')).s, 400, 'sabit yönetici panelden düşürülemez')
    assert.equal((await rehberEkle()).s, 403)

    // editör: yalnızca rehber; rol oturum kapanmadan hemen geçerli
    assert.equal((await rolVer('YETKILI@ogr.ktu.edu.tr', 'editor')).s, 200)
    assert.deepEqual((await istek('/api/ben', { token: yetkili.token })).o.kullanici.izinler, ['rehber'])
    assert.equal((await rehberEkle()).s, 200)
    assert.equal((await istek('/api/yonetim/kutular', { token: yetkili.token })).s, 403)
    assert.equal((await istek('/api/bildirimler', { token: yetkili.token })).s, 403)

    // görevli: bildirim ve kutu, ama rol yönetimi yok
    assert.equal((await rolVer('yetkili@ogr.ktu.edu.tr', 'gorevli')).s, 200)
    assert.equal((await istek('/api/yonetim/kutular', { token: yetkili.token })).s, 200)
    assert.equal((await istek('/api/bildirimler', { token: yetkili.token })).s, 200)
    assert.equal((await istek('/api/yonetim/roller', { token: yetkili.token })).s, 403)
    assert.equal((await rolVer('yetkili@ogr.ktu.edu.tr', 'ogrenci', yetkili.token)).s, 403)

    const { o } = await istek('/api/yonetim/roller', { token: gorevli.token })
    assert.deepEqual(o.kullanicilar, [{ email: 'yetkili@ogr.ktu.edu.tr', rol: 'gorevli', sabit: false }])
    assert.deepEqual(
      o.kayitlar.map((r) => [r.hedef, r.veren, r.eski, r.yeni]),
      [
        ['yetkili@ogr.ktu.edu.tr', 'gorevli@ktu.edu.tr', 'editor', 'gorevli'],
        ['yetkili@ogr.ktu.edu.tr', 'gorevli@ktu.edu.tr', 'ogrenci', 'editor'],
      ],
    )

    // yetkiyi geri alma
    assert.equal((await rolVer('yetkili@ogr.ktu.edu.tr', 'ogrenci')).s, 200)
    assert.equal((await istek('/api/bildirimler', { token: yetkili.token })).s, 403)
  })

  await t.test('fotoğrafla atık tanıma', async () => {
    const kisi = await girisYap('foto@ogr.ktu.edu.tr')
    const sor = (token, tip = 'image/jpeg') => {
      const form = new FormData()
      form.set('foto', new Blob([Buffer.from('ffd8ffe0', 'hex')], { type: tip }), 'foto.jpg')
      return istek('/api/gorsel', { method: 'POST', form, token })
    }
    const yanit = (o, stop_reason = 'end_turn') => ({ type: 'message', role: 'assistant', content: [{ type: 'text', text: JSON.stringify(o) }], stop_reason, usage: {} })
    const pet = { ad: 'PET şişe', tur: 'plastik', neden: 'Boşaltıp plastik kutusuna atın.' }

    assert.deepEqual((await istek('/api/gorsel')).o, { acik: false }, 'anahtar yokken kapalı')
    assert.equal((await sor(kisi.token)).s, 404)
    process.env.ANTHROPIC_API_KEY = 'test-anahtari'
    assert.deepEqual((await istek('/api/gorsel')).o, { acik: true })
    assert.equal((await sor()).s, 401)
    assert.equal((await sor(kisi.token, 'text/html')).s, 400, 'yalnızca resim')
    assert.equal(modelIstekleri.length, 0, 'geçersiz istek modele gitmez')

    modelYaniti = yanit(pet)
    assert.deepEqual((await sor(kisi.token)).o, pet)
    assert.equal(modelIstekleri[0].messages[0].content[0].source.data, Buffer.from('ffd8ffe0', 'hex').toString('base64'))

    // reddedilen, uydurma türlü ve hatalı yanıtlar: ayrıntı sızmaz, kullanıcının hakkı yanmaz
    for (const y of [yanit(pet, 'refusal'), yanit({ ...pet, tur: 'uydurma' }), { status: 401, type: 'error', error: { type: 'authentication_error', message: 'gizli ayrıntı' } }]) {
      modelYaniti = y
      const r = await sor(kisi.token)
      assert.equal(r.s, 422)
      assert.ok(!r.o.message.includes('gizli'))
    }
    // günlük 10 hak: eşzamanlı isteklerle de aşılmaz (biri yukarıda kullanıldı)
    modelYaniti = yanit(pet)
    const durumlar = (await Promise.all(Array.from({ length: 12 }, () => sor(kisi.token)))).map((r) => r.s)
    assert.equal(durumlar.filter((s) => s === 200).length, 9)
    assert.equal(durumlar.filter((s) => s === 429).length, 3)
    // site toplamı: başka kullanıcı da durur
    process.env.GORSEL_GUNLUK = '1'
    assert.equal((await sor(gorevli.token)).s, 429)
    delete process.env.GORSEL_GUNLUK
    delete process.env.ANTHROPIC_API_KEY
  })

  await t.test('hesap silme', async () => {
    assert.equal((await istek('/api/ben', { method: 'DELETE', token: ogr.token })).s, 200)
    assert.equal((await istek('/api/ben', { token: ogr.token })).s, 401)
    const [[{ n }]] = await db.query('SELECT COUNT(*) n FROM puanlar')
    assert.equal(n, 0, 'puanlar ve bildirimler de silinir')
  })
})
