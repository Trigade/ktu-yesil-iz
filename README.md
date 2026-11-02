# KTÜ Yeşil İz

Kampüs geri dönüşüm haritası ve "Bunu nereye atmalıyım?" rehberi (Faz 1), KTÜ e-postasıyla giriş ve kutu bildirimi (Faz 2).

- `backend/` — PocketBase (veritabanı + yönetim paneli + siteyi sunar)
- `backend/pb_hooks/` — sunucu kuralları: spam sınırı, fotoğraf temizliği, geliştirmede e-postayı konsola yazma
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

**Görevli atama:** Bildirimleri onaylayacak kişi (koordinatörlük/personel) önce uygulamadan kendi KTÜ e-postasıyla bir kez giriş yapar. Sonra panelde `users` → o kişi → `rol` = `gorevli`. Uygulamada "Bildirimler" butonu görünür.

**Örnek veriyi silin:** "Örnek Kutu 1–8" uydurma konumlardır. Gerçek kutular girilince panelden silin. Rehberdeki 4 örnek kayıt sunumdan alınmıştır, doğrulanmamıştır.

## Giriş ve e-posta (Faz 2)

Giriş şifresizdir: kullanıcı KTÜ e-postasını yazar, e-postasına gelen 8 haneli kodla girer. Yalnızca `@ogr.ktu.edu.tr` ve `@ktu.edu.tr` kabul edilir (değiştirmek için panelde `users` → `email` alanı → izin verilen domainler).

- **Yerelde (SMTP ayarlı değilken):** e-posta gönderilmez, kod PocketBase'in konsoluna `[mail]` satırı olarak yazılır.
- **Gerçek kullanım için:** panelde Settings → Mail settings → SMTP'yi açın (üniversite SMTP'si veya Brevo/Resend gibi bir servis). Ayarlanmazsa kimse kod alamaz.

**Bildirimler:** kişi başı günde en fazla 10; aynı kutu için aynı konuda bekleyen bildirim varsa yenisi alınmaz. Fotoğraflar telefonda küçültülür (konum bilgisi silinir), yalnızca giriş yapmış kullanıcılar token ile görebilir ve 30 gün sonra her gece 03:00'te silinir.

**KVKK:** Giriş ekranındaki aydınlatma metni (`web/src/Giris.jsx`) **taslaktır**; üniversitenin KVKK/hukuk birimi onaylamadan gerçek kullanıcıya açmayın. Bir kullanıcı silinince bildirimleri de silinir.

## Puan, rozet, fakülte ligi (Faz 3)

Puanlar yalnızca rozet ve lig içindir; gerçek ödüle (para, hediye çeki) bağlamayın, yoksa hileye değer hale gelir.

| Kaynak | Puan | Kural |
|---|---|---|
| Kutu QR'ı | 5 | Kutuya en fazla 50 m; konum hassasiyeti ±100 m'den kötüyse reddedilir. Aynı kutudan günde 1, kişi başı günde en çok 3 kutu (Türkiye saatine göre). |
| Onaylanan bildirim | 10 | Görevli "Onayla" dediğinde bildirim sahibine bir kez. |
| Haftalık bilgi yarışması | Doğru başına 2 | `dogrulandi` işaretli rehber kayıtlarından rastgele 5 soru. Haftada bir kez puan (pazartesi sıfırlanır). Doğrulanmış kayıt yoksa yarışma boş görünür. |

Puan değerleri ve sınırlar `backend/pb_hooks/main.pb.js` içinde; değiştirince PocketBase'i yeniden başlatın. Rozetler `web/src/lib.js` → `ROZETLER`.

**QR etiketleri:** Her kutunun gizli bir QR kodu var (`qr` alanı, yalnızca panelde görünür). Görevli: "Bildirimler" → "QR etiketlerini yazdır". **Sayfayı yayındaki adresten (ngrok sabit domain) açıp yazdırın**; etiket, açıldığı adresi içerir. Telefon kamerasıyla okutunca uygulama açılır, giriş yoksa önce giriş ister, sonra konumu kontrol eder.
- Bir etiket sökülüp başka yere taşınırsa: panelde kutunun `qr` alanını silip boş bırakın (yeni kod üretilir) ve etiketi yeniden yazdırın.
- Migration geri alınıp yeniden çalıştırılırsa bütün kodlar değişir; basılı etiketler geçersiz olur.

**Fakülte ligi:** Bu ayın toplamı, herkese açık, kişi bazında puan göstermez. Kullanıcı fakültesini bir kez seçer; yanlış seçtiyse panelden `users` → `fakulte` düzeltilir. Fakülte listesi **taslaktır**; güncel listeyle hem `backend/pb_migrations/1762200000_puan_lig.js` hem `web/src/lib.js` → `FAKULTELER` güncellenmeli (yeni değer eklemek için panelde `users` → `fakulte` alanına da ekleyin).

**Bilinen sınır:** Android'deki sahte GPS uygulamalarıyla konum kontrolü aşılabilir. Ödül rozet olduğu için kabul edilebilir.

## Dışarı açma (ngrok)

```bash
ngrok http 8090
```

Kalıcı link için ngrok'un ücretsiz sabit domain'ini kullanın (`ngrok http --url=ALANADI 8090`); QR'lar bu linke basılacağı için link değişmemeli. Gerçek öğrenci verisi (Faz 2) toplanmaya başlamadan önce kalıcı bir sunucuya taşının.
