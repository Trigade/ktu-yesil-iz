# KTÜ Yeşil İz — Faz 1

Kampüs geri dönüşüm haritası ve "Bunu nereye atmalıyım?" rehberi.

- `backend/` — PocketBase (veritabanı + yönetim paneli + siteyi sunar)
- `web/` — React (Vite) arayüzü

## İlk kurulum (bir kez)

`pocketbase.exe` git'e eklenmez. Yoksa [PocketBase releases](https://github.com/pocketbase/pocketbase/releases) sayfasından `windows_amd64` zip'ini indirip `backend/` içine çıkarın.

```bash
cd backend
./pocketbase.exe superuser upsert EPOSTA SIFRE
cd ../web
npm install
npm run build
```

## Çalıştırma

```bash
cd backend
./pocketbase.exe serve
```

- Site: http://127.0.0.1:8090
- Yönetim paneli: http://127.0.0.1:8090/_/

Migration'lar `serve` sırasında otomatik uygulanır (koleksiyonlar + örnek veri).

## Geliştirme

Arayüzde değişiklik yaparken PocketBase açıkken ikinci bir terminalde:

```bash
cd web
npm run dev
```

http://localhost:5173 açılır, kaydettikçe yenilenir. Yayına hazırlamak için `npm run build` (çıktı `backend/pb_public/` içine gider). Testler: `node --test src/lib.test.js`.

## Veri girişi (yönetim paneli)

**Kutular** (`kutular`):
1. Google Haritalar'da kutunun yerine sağ tıklayın, en üstteki koordinata tıklayın (kopyalanır: `40.9953, 39.7745`).
2. Panelde yeni kayıt → `konum` alanında **Latitude = ilk sayı (40.99…), Longitude = ikinci sayı (39.77…)**. Panelde sıra ters olabilir; karıştırılırsa kutu haritada başka ülkede görünür.
3. `turler`, `ad` ve `tarif` ("Fen Fakültesi A Blok girişi, merdiven yanı") doldurun; varsa fotoğraf ekleyin.
4. Kutu kaldırıldıysa silmek yerine `pasif` işaretleyin.

**Rehber** (`rehber`): `ad`, virgülle ayrılmış `es_anlamlilar` (arama bunlarda da çalışır), `kutu`, `gerekce`, `kaynak`. Biyoloji ekibi onayladığında `dogrulandi` işaretlenir; işaretsizlerde arayüz uyarı gösterir.

**Örnek veriyi silin:** "Örnek Kutu 1–8" uydurma konumlardır. Gerçek kutular girilince panelden silin. Rehberdeki 4 örnek kayıt sunumdan alınmıştır, doğrulanmamıştır.

## Dışarı açma (ngrok)

```bash
ngrok http 8090
```

Kalıcı link için ngrok'un ücretsiz sabit domain'ini kullanın (`ngrok http --url=ALANADI 8090`); QR'lar bu linke basılacağı için link değişmemeli. Gerçek öğrenci verisi (Faz 2) toplanmaya başlamadan önce kalıcı bir sunucuya taşının.
