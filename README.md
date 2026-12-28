# KTÜ Yeşil İz

Kampüs geri dönüşüm haritası: en yakın kutu, "Bunu nereye atmalıyım?" rehberi, kutu sorunu bildirimi, QR ile puan, rozetler ve fakülte ligi.

- **Arayüz:** React + Vite (`web/`)
- **Sunucu:** Node.js + Express (`server/`), Hostinger'ın Node.js Web App özelliğinde çalışır
- **Veritabanı:** MySQL. Tablolar sunucu ilk açıldığında kendiliğinden oluşturulur.

## Yerelde çalıştırma

Gerekenler: Node.js 22+, MySQL 8 (veya MariaDB).

```bash
npm install
```

`.env.example` dosyasını `.env` olarak kopyalayıp veritabanı bilgilerini girin. `YONETICILER` satırına kendi e-postanızı yazarsanız yönetim paneli size açılır.

```bash
npm run ornek-veri
```

Bu komut 8 uydurma kutu ve 4 rehber kaydı ekler. Yalnızca yerelde kullanın, yayındaki veritabanında çalıştırmayın.

İki terminal açın:

```bash
npm run sunucu
```

```bash
npm run dev
```

Uygulama http://localhost:5173 adresinde açılır. SMTP ayarlı değilken e-posta gönderilmez; giriş kodu sunucu terminaline `[mail]` satırı olarak yazılır.

Yayındaki hali denemek için `npm run build`, ardından `npm start` çalıştırın: http://localhost:3000.

**Bu bilgisayardaki geliştirme MySQL'i:** Bilgisayarınızdaki MySQL kurulumuna dokunulmadı. Proje için ayrı bir veri klasörü (`%LOCALAPPDATA%\yesiliz-mysql`) 3307 portunda çalışıyor, root şifresi yok. Bilgisayar yeniden başladıktan sonra şöyle açın:

```bash
"/c/Program Files/MySQL/MySQL Server 8.4/bin/mysqld.exe" --datadir="$LOCALAPPDATA/yesiliz-mysql" --port=3307 --bind-address=127.0.0.1 --mysqlx=OFF
```

## Testler

```bash
npm test
```

```bash
npm run test:api
```

```bash
npm run e2e
```

`npm test` saf kuralları test eder. `test:api` MySQL'de geçici bir `_test` veritabanı kurup giriş, yetkiler, QR, bildirim, puan, yarışma ve hesap silme kurallarını uçtan uca dener; bitince veritabanını siler.

`e2e` (Playwright) arayüzü derleyip geçici bir `_e2e` veritabanıyla 3100 portunda ayrı bir sunucu açar ve gerçek tarayıcıda kullanıcı gibi dener: haritada kutular, süzme ve yürüyüş rotası; rehber araması; kayıt, çıkış, şifreyle giriş; QR okutup puan, Eko Sayaç ve rozet; bildirim ve görevli onayı; rol verme ve editörün kısıtlı paneli; haftalık yarışma; telefon ekranında yana taşma; uygulama içi QR tarayıcıyla kutu etiketi okutma (sahte kamera görüntüsüne basılmış gerçek bir QR kodu, `e2e/tarayici.spec.js`). Giriş kodları sunucu çıktısından okunur; harita karoları ve rota servisi dışarıya gitmez (sabit yanıt). Varsayılan olarak bilgisayardaki Edge kullanılır; Edge yoksa `npx playwright install chromium` ve `E2E_TARAYICI=chromium npm run e2e`. MySQL açık olmalı. Testler `e2e/` klasöründe.

## Görevliler

Yetkiler sabit rollerle verilir (izin tablosu: `server/kurallar.js`):

| Rol | Yetki |
|---|---|
| Öğrenci | Varsayılan: QR, bildirim, puan |
| Rehber editörü | Atık rehberini ekler, düzenler, doğrular |
| Görevli | Rehber + bildirim onaylama + kutular ve QR etiketleri |
| Yönetici | Hepsi + panelden rol verme (Yönetim → Roller) |

Yöneticiler yalnızca `YONETICILER` ortam değişkeninden (virgülle ayrılmış e-postalar; eski adı `GOREVLILER` da okunur) belirlenir; panelden kimse yönetici yapılamaz ve sabit yöneticinin rolü panelden değişmez. Böylece bir yetkili hesabı ele geçirilse bile en üst yetki Hostinger'da kalır. Diğer rolleri yönetici panelden, uygulamaya en az bir kez giriş yapmış kişilere verir; değişiklik hemen geçerli olur ve kim kime ne zaman hangi rolü verdi kaydı tutulur (`rol_kayitlari`). Yetkili kişi giriş yapınca üst menüde "Yönetim" butonunu görür ve yalnızca yetkisi olan bölümleri görür.

- **Kutu ekleme:** Google Haritalar'da kutunun yerine sağ tıklayın ve en üstteki koordinata tıklayın (kopyalanır). Görevli → Kutular → Yeni kutu → Konum alanına yapıştırın.
- Kaldırılan kutuyu silmeyin, **Pasif** işaretleyin. Eski bildirimler ve puanlar korunur.
- **Rehber:** "Biyoloji ekibi doğruladı" işaretlenmeyen kayıtta arayüz uyarı gösterir, bu kayıt yarışmada da sorulmaz.
- **Kutu envanteri:** `server/gercek-kutular.json`, sahadan alınan 55 gerçek kutudur (kaynak: "KTÜ YEŞİL İZ KOORDİNAT BİLGİLERİ.xlsx"; konum adı, kutu tipi, bölmeler, GPS). Açılışta bir kez yüklenir: krokiden eklenmiş eski test kutuları silinir, kutular tablosunda başka kutu varsa (görevli önceden girdiyse) envanter eklenmez. Aynı koordinattaki ikinci kutu haritada üst üste binmesin diye ~3 m kaydırılır. Sonraki değişiklikler Görevli → Kutular'dan yapılır; JSON yalnızca ilk yükleme içindir. Tür eşlemesi: 3 bölmeli ünite → kâğıt, plastik, cam, metal (gri "diğer" bölmesi haritada tür değil); mavi kafes → kâğıt; PET kumbara → plastik; DOA → cam, plastik, metal; mobil merkezler bölmelerine göre.
- **Kimler kayıt olabilir:** Şimdilik her e-posta adresiyle kayıt olunabilir (Türkçe karakter içermeyen). Yalnızca KTÜ adreslerine (`@ogr.ktu.edu.tr`, `@ktu.edu.tr`) kapatmak için Hostinger ortam değişkenlerine `SADECE_KTU=1` ekleyip yeniden başlatın; mevcut KTÜ dışı hesaplar ve puanları silinmez, açık oturumları 30 gün sürer, ama yeniden giriş yapamaz ve kod alamazlar.
- **Kod e-postası sınırı:** Aynı adrese tekrar kod için 1, 2, 3, 5, 8 dk beklenir (Fibonacci); 24 saatte en çok 6 kod. Site geneli günlük sınır `EPOSTA_GUNLUK` (varsayılan 300); yeni kayıtlar bunun en çok %70'ini kullanır, kalan kayıtlı kullanıcıların "Şifremi unuttum"u için ayrılır.
- **Hazır rehber:** `server/rehber-veri.js` içindeki ~1200 genel kayıt (Türkiye mevzuatı ve yaygın sıfır atık uygulamasına göre), rehber tablosu **boşken** uygulama açılırken bir kez, doğrulanmamış olarak yüklenir. Biyoloji ekibi Görevli → Rehber'den "Yalnızca doğrulanmamışlar" ile arayıp düzeltir ve doğrular. Yalnızca bir kez yüklenir (`kurulum` tablosu hatırlar); tablo sonradan boşaltılsa da geri gelmez. Organik, atık yağ, tekstil ve ilaç ayrı türlerdir (Sıfır Atık renk kodları); "Özel toplama" kalan teslim noktalı atıklar içindir (tehlikeli atık, büyük eşya, laboratuvar atığı). **Rehber eki:** `server/rehber-ek.js` yerel (fındık, hamsi, karalahana), kampüs ve laboratuvar ağırlıklı ~300 kayıt daha ekler; açılışta bir kez, rehberde aynı adla kayıt yoksa doğrulanmış olarak eklenir (`rehber_ek_1`). Bu türler sonradan ayrıldı: canlıda önceden yüklenmiş, doğrulanmamış kayıtlar açılışta bir kez yeni türe taşınır. 24.12.2026'da proje sahibinin kararıyla o güne kadarki tüm kayıtlar açılışta bir kez doğrulanmış işaretlendi (`rehber_dogrulandi` adımı); bundan sonra eklenen kayıtlar yine formdaki işarete göre girer.

## Arayüz

**Renkler ve gece modu:** Palet logodan alınmıştır ve sade tutulur (düz zemin, lacivert yazı, tek vurgu rengi yeşil, renk geçişi yok). `web/src/App.css` başındaki değişkenlerde durur; bileşenlere renk yazılmaz, gece modu yalnızca bu değişkenleri değiştirir. İlk açılışta cihazın ayarına uyulur, üst çubuktaki ay/güneş düğmesiyle değiştirilir ve cihazda hatırlanır. Sokak haritası gece modunda CSS ile ters çevrilir.

Arayüz cihazın kendi yazı tipini ve çizgi simgeleri (`web/src/Simge.jsx`) kullanır; logo `web/public/logo.png`, uygulama ikonları bu logodan üretilir. Atık türü resimleri `atiklar.jpg`, rozetler `madalyalar.webp` (kazanılmamışlar gri ve kilitli), puan kartının zemini `karadeniz.jpg` içindedir. Haritadaki pinler kutunun cinsine göre simge taşır (`web/src/haritaSimgeleri.js`): mobil atık getirme merkezi, depozito makinesi, kâğıt, PET kumbarası, tekstil; 3 bölmeli üniteler ve diğerleri geri dönüşüm simgesiyle gösterilir. Görevli kutu eklerken konumu uydu görüntüsünde dokunarak ya da "Konumumu kullan" ile seçebilir.

**Eko Sayaç:** Kullanıcı QR okuturken isteğe bağlı olarak ne attığını seçer (en çok 10 adet); kayıt yalnızca konumu doğrulanan okutmada tutulur ve puanı değiştirmez, böylece sayıyı şişirmenin bir getirisi yoktur. Su ve CO₂ katsayıları `web/src/lib.js` → `ATIKLAR` içindedir; sunum ekibinin değerleridir, biyoloji ekibi kaynaklarla doğrulamalıdır. Kâğıt mendil ve ıslak mendil geri dönüştürülemez: yalnızca gri "diğer atık" bölmesi olan 3/4 bölmeli ünitelerde listelenir, tasarrufa ve "geri dönüşüme gitti" sayısına eklenmez.

**QR okutma:** Öğrenci kutu etiketini telefonun kamera uygulamasıyla ya da haritadaki "QR okut" düğmesiyle okutur. Uygulama içi tarayıcı (`web/src/Tarayici.jsx`) arka kamerayı açar ve görüntüyü jsQR ile çözer (iPhone dahil; kamera yalnızca HTTPS'te açılır). Çözücü yalnızca tarayıcı açılınca indirilir.

**Fotoğrafla sorma:** Atık Rehberi'nin üstündeki düğmeyle atığın fotoğrafı çekilir, uygulama kutusunu gösterir. İki yolu vardır:

- **Ücretsiz (varsayılan):** `web/src/tarama.js`, MobileNet v2 modelini (`web/public/mobilenet/`, 14 MB, Google, Apache 2.0) öğrencinin telefonunda çalıştırır; fotoğraf gönderilmez, giriş gerekmez. Yöntem sunum ekibinin tasarımından alındı. Model 1000 genel nesne tanır, atık için eğitilmemiştir; pil ve içecek kutusu gibi atıkları tanımaz. Nesneler `ESLEME` ile rehber kayıtlarına bağlanır, kutu ve açıklama rehberden gelir. Rehberde adı değişen kayıt eşleşmez.
- **API (isteğe bağlı):** Sunucuda `ANTHROPIC_API_KEY` varsa bunun yerine Claude API'ye (`server/gorsel.js`, `claude-opus-5-6`) sorulur ve giriş gerekir. Sınır kişi başı günde 10 (`SINIR.gorselGunluk`), site geneli `GORSEL_GUNLUK` (varsayılan 100). Fotoğraf bizde saklanmaz, Anthropic 30 gün saklar. Talimattaki ayrıştırma kuralları rehberle aynı tutulmalıdır.

**Giriş:** Giriş penceresi önce "Öğrenci girişi" ve "Personel girişi" sorar. Hesap sistemi ve yetkiler aynıdır; personel ekranı yalnızca KTÜ personel e-postasını örnek gösterir. Yetkiyi yine roller belirler.

## Uygulama olarak yükleme (PWA)

Site telefona uygulama gibi kurulabilir: Android/Chrome'da "Ana ekrana ekle" ya da "Uygulamayı yükle", iPhone/Safari'de Paylaş → "Ana Ekrana Ekle". `web/public/manifest.webmanifest` adı, renkleri ve ikonları (logo.jpeg'den üretilen `icon-192`, `icon-512`, `icon-maskable-512`, `apple-touch-icon`) tanımlar. `web/public/sw.js` uygulama kabuğunu önbelleğe alır; internet yokken uygulama açılır ama kutu, puan ve giriş gibi veriler gelmez. API istekleri ve harita karoları hiç önbelleğe alınmaz. `sw.js` değişince `SURUM` artırılırsa eski önbellek silinir. Service worker yalnızca derlenmiş sürümde (`npm start`) ve HTTPS ya da localhost'ta çalışır.

## Puanlar

Puanlar yalnızca rozet ve lig içindir. Gerçek ödüle (para, hediye çeki) bağlamayın; bağlanırsa hile yapmaya değer hale gelir.

| Kaynak | Puan | Kural |
|---|---|---|
| Kutu QR'ı | 5 | Kutuya en fazla 50 m olmalı. Konum hassasiyeti ±100 m'den kötüyse reddedilir. Aynı kutudan günde 1 kez, kişi başı günde en çok 3 kutu (Türkiye saatiyle). |
| Onaylanan bildirim | 10 | Görevli onayladığında bildirim sahibine bir kez verilir. |
| Haftalık bilgi yarışması | Doğru başına 2 | Doğrulanmış rehberden 3 "hangi kutuya" sorusu ve `server/quiz-sorulari.js`'teki bilgi sorularından 2'si (renk kodları, kampüs kutuları, plastik türleri, mevzuat) sorulur; bilgi sorularının açıklaması cevaptan sonra gösterilir. Puan haftada bir kez verilir. |

Puan değerleri ve sınırlar `server/kurallar.js` dosyasında, rozetler `web/src/lib.js` → `ROZETLER` içinde.

**QR etiketleri:** Görevli → QR etiketleri → Yazdır. **Sayfayı yayındaki adresten açıp yazdırın**; etiket, sayfanın açıldığı adresi içerir. Bir etiket sökülürse ya da taşınırsa kutuyu düzenleyip "QR kodunu yenile"yi işaretleyin ve yeni etiketi basın.

**Fakülte ligi:** Bu ayın toplamlarını gösterir, kişi bazında puan göstermez. Kullanıcı fakültesini bir kez seçer. Fakülte listesi **taslaktır**; güncel listeyle hem `server/kurallar.js` hem `web/src/lib.js` içindeki `FAKULTELER` güncellenmeli.

**Bilinen sınır:** Android'deki sahte GPS uygulamalarıyla konum kontrolü aşılabilir.

## KVKK

- Giriş ekranındaki aydınlatma metni (`web/src/Giris.jsx`) **taslaktır** ve `[SUNUCU ÜLKESİ]` yer tutucusunu içerir. Üniversitenin KVKK/hukuk birimi onaylamadan gerçek kullanıcıya açmayın.
- Hesap, e-postaya gelen kod doğrulanınca açılır ve kullanıcı o anda bir şifre belirler; sonraki girişler e-posta + şifreyledir (şifreler scrypt ile tuzlanıp saklanır). "Şifremi unuttum" yine e-posta koduyla yeni şifre belirletir ve açık oturumları kapatır. Kullanıcı "Puanlar" ekranından hesabını ve tüm verilerini kendisi silebilir.
- "En yakın kutu" için konum sunucuya gönderilmez. Kullanıcı kutu kartında "Yürüyüş rotasını göster"e basarsa başlangıç (konumu) ve kutu konumu, yaya rotası için OpenStreetMap Almanya'nın (FOSSGIS) ücretsiz yönlendirme servisine (`routing.openstreetmap.de`) gönderilir; rota haritada çizilir, bizim sunucuya bir şey gitmez. Bu servis adil kullanım koşuluyla ücretsizdir; trafik çok artarsa kendi OSRM sunucusu kurulmalı (`web/src/lib.js` → `ROTA_SERVISI`). Aydınlatma metninde bu gönderim belirtildi. QR okutulurken konum yalnızca o anki mesafe kontrolünde kullanılır, saklanmaz.
- Bildirim fotoğrafları telefonda küçültülür (konum bilgisi de silinir), yalnızca görevliler görebilir ve 30 gün sonra silinir.

## Hostinger'a yükleme

Hostinger'ın "Business/Unlimited" paketi Node.js Web App destekliyor (5 uygulama hakkı). Adımlar:

1. **Domain:** Domain'i satın alın ve aynı hesapta olduğundan emin olun.
2. **GitHub:** Bu klasörü **private** bir GitHub reposuna gönderin. `.env` dosyası `.gitignore` içinde olduğu için repoya gitmez.
3. **Veritabanı:** hPanel → Veritabanları → MySQL → yeni veritabanı ve kullanıcı oluşturun. Veritabanı adını, kullanıcı adını, şifreyi ve hPanel'de yazan host'u not edin.
4. **E-posta:** hPanel → E-postalar → domain için `noreply@...` gibi bir adres açın. SMTP bilgileri hPanel'de yazar (genelde `smtp.hostinger.com`, port 465).
5. **Uygulama:** hPanel → Web siteleri → Web sitesi ekle → **Node.js Web App** → GitHub'dan bu repo.
   - Build komutu: `npm run build`
   - Giriş dosyası (entry file): `server/index.js`
   - Node sürümü: 22 veya 24
6. **Ortam değişkenleri** (Node.js paneli → Environment Variables): `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`, `ANTHROPIC_API_KEY` (isteğe bağlı, fotoğrafla sorma), `YONETICILER` (canlıda hâlâ `GOREVLILER` adıyla duruyorsa değiştirmek gerekmez). `PORT` değişkenini Hostinger kendisi verir.
7. **Deploy** edin. Görevli e-postasıyla giriş yapın, gerçek kutuları girin, sonra etiketleri yazdırın.

Bu paketin bilinen kısıtları ve uygulamanın bunlara göre yaptıkları:
- Her yeni sürüm yüklendiğinde klasör sıfırlanıyor; fotoğraflar bu yüzden diske değil MySQL'e kaydediliyor.
- Sürekli çalışan arka plan işi yok; eski fotoğraflar bildirim işlemleri sırasında siliniyor.
- Her istek en fazla 120 saniye sürebiliyor; uygulamanın hiçbir isteği bu kadar uzun sürmüyor.

**İlk yüklemede kontrol edilecekler:**
- MySQL host'unun doğru olduğu: `localhost` mı, hPanel'de yazan adres mi?
- Hostinger'ın build sırasında `vite`'ı kurduğu. `vite` bu yüzden normal bağımlılıklar arasına alındı.
