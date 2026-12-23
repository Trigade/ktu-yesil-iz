// Rehber eki (24.12.2026): yerel (Karadeniz), kampüs ve laboratuvar ağırlıklı yeni kayıtlar. Doğrulanmış olarak eklenir:
// canlıda açılışta bir kez, rehberde aynı adla kayıt yoksa (db.js → rehberEkYukle). Biçim rehber-veri.js ile aynı.
import { AEEE, AMB, GENEL, ILAC, PIL, SA, TEH, TEKS, YAG } from './rehber-veri.js'

const ORGANIK = 'Organik (yiyecek ve bitki) atık. Kampüste kompost ya da organik atık kutusu varsa oraya; yoksa genel atığa. Geri dönüşüm kutularına atmayın, diğer atıkları kirletir.'
const LAB = 'Laboratuvar atığı. Evsel kutulara atılmaz; KTÜ laboratuvarının atık prosedürüne göre etiketli kaba konur ve laboratuvar sorumlusuna teslim edilir.'

export const REHBER_EK = [
  ['organik', ORGANIK, SA, [
    'Fındık kabuğu', 'Fındık zarı', 'Ceviz kabuğu', 'Kestane kabuğu', 'Hamsi kılçığı|hamsi başı', 'Balık pulu', 'Mısır koçanı', 'Mısır püskülü',
    'Karalahana sapı|lahana sapı', 'Pancar yaprağı', 'Pazı sapı', 'Kivi kabuğu', 'Hurma çekirdeği', 'Zeytin çekirdeği', 'Kayısı çekirdeği', 'Şeftali çekirdeği',
    'Kiraz sapı', 'Üzüm sapı', 'Nar kabuğu', 'Ayva kabuğu', 'Kavun kabuğu', 'Karpuz kabuğu', 'Mandalina kabuğu', 'Greyfurt kabuğu', 'Limon kabuğu',
    'Avokado kabuğu', 'Ananas kabuğu', 'Ay çekirdeği kabuğu|çiğdem kabuğu', 'Kabak çekirdeği kabuğu', 'Yer fıstığı kabuğu', 'Antep fıstığı kabuğu',
    'Bayat simit', 'Bayat poğaça', 'Pide kenarı', 'Pilav artığı', 'Makarna artığı', 'Çorba artığı', 'Salata artığı', 'Haşlanmış yumurta kabuğu',
    'Filtre kahve posası', 'Ihlamur posası|bitki çayı posası', 'Kuru yaprak', 'Biçilmiş çim', 'İnce budama dalı',
    'Kokmuş meyve', 'Küflü ekmek', 'Soğan kabuğu', 'Sarımsak kabuğu', 'Patates kabuğu', 'Havuç kabuğu', 'Salatalık kabuğu',
    'Biber sapı ve çekirdeği', 'Domates sapı', 'Maydanoz sapı', 'Turp yaprağı', 'Enginar yaprağı', 'Bezelye kabuğu', 'Bakla kabuğu', 'Taze fasulye ucu',
    'Mantar sapı', 'Kabak kabuğu', 'Patlıcan kabuğu', 'Elma çekirdeği', 'Armut sapı', 'Muz sapı', 'Hurma (bozulmuş)', 'Kuru üzüm (bozulmuş)',
  ]],
  ['cam', 'Cam ambalaj. Boşaltıp kabaca durulayın, metal kapağı ayırın (metal kutusuna); cam kutusuna ya da kampüsteki 3 bölmeli ünitenin mavi bölmesine atın.', AMB, [
    'Turşu kavanozu', 'Cam bal kavanozu', 'Cam reçel kavanozu', 'Cam salça kavanozu', 'Cam zeytin kavanozu', 'Bebek maması cam kavanozu', 'Cam kahve kavanozu',
    'Hazır sos cam kavanozu', 'Pekmez cam şişesi', 'Sirke cam şişesi', 'Zeytinyağı cam şişesi', 'Maden suyu şişesi|soda şişesi (cam)', 'Meyve suyu cam şişesi',
    'Süt cam şişesi', 'Şarap şişesi', 'Bira şişesi', 'Rakı şişesi', 'Boş parfüm şişesi (cam)', 'Kolonya cam şişesi', 'Krem cam kavanozu',
    'Gazoz cam şişesi', 'Limonata cam şişesi', 'Kefir cam şişesi', 'Ayran cam şişesi', 'Soğuk kahve cam şişesi', 'Kombucha şişesi', 'Şalgam cam şişesi',
    'Nar ekşisi cam şişesi', 'Hardal cam kavanozu', 'Mayonez cam kavanozu', 'Tahin cam kavanozu', 'Fındık ezmesi cam kavanozu', 'Cam yoğurt kavanozu',
    'Cam baharat kavanozu', 'Közlenmiş biber kavanozu', 'Kapari kavanozu', 'Mantar konservesi kavanozu', 'Enerji içeceği cam şişesi', 'Meyve sirkesi cam şişesi',
  ]],
  ['genel', 'Ambalaj camı değildir; erime sıcaklığı ve bileşimi farklı olduğu için cam şişe geri dönüşümünü bozar. Kırıksa kâğıda sarıp genel atığa atın.', GENEL, [
    'Kristal bardak', 'Cam vazo', 'Cam tabak', 'Opal tabak', 'Porselen fincan', 'Seramik kupa', 'Kırık toprak saksı',
    'Fırın camı', 'Cam kesme tahtası', 'Cam masa üstü parçası', 'Gözlük camı', 'Saat camı', 'Telefon ekran koruyucu (cam)', 'Kırık çay bardağı', 'Kırık su bardağı',
  ]],
  ['metal', 'Metal ambalaj ya da küçük metal eşya. Boşaltıp kabaca durulayın; metal kutusuna ya da kampüsteki 3 bölmeli ünitenin mavi bölmesine atın. Keskin kenarları içe bükün.', AMB, [
    'Ton balığı konservesi kutusu', 'Mısır konservesi kutusu', 'Bezelye konservesi kutusu', 'Salça tenekesi', 'Zeytinyağı tenekesi', 'Peynir tenekesi',
    'Bisküvi teneke kutusu', 'Çay teneke kutusu', 'Kahve teneke kutusu', 'Bebek maması teneke kutusu', 'Hamsi konservesi kutusu', 'Sardalya kutusu',
    'Metal kavanoz kapağı', 'Bira kutusu', 'Enerji içeceği kutusu', 'Metal soda kutusu', 'Temiz alüminyum folyo', 'Temiz alüminyum tepsi',
    'Temiz alüminyum yemek kabı', 'Tealight mum alüminyum kabı|mum kabı', 'Boş alüminyum kahve kapsülü', 'Konserve kapağı', 'Metal çay kaşığı',
    'Metal çatal', 'Anahtar', 'Raptiye', 'Metal elbise askısı', 'Çivi', 'Vida', 'Somun', 'Metal kalemtıraş', 'Metal cetvel', 'Metal kurdele teli',
    'Boş metal boya kalemi kutusu', 'Metal şeker kutusu', 'Lokum teneke kutusu', 'Helva tenekesi', 'Metal bal tenekesi', 'Kurabiye teneke kutusu',
  ]],
  ['kagit', 'Kâğıt ve karton. Kuru ve temizse kâğıt kutusuna ya da kampüsteki 3 bölmeli ünitenin mavi bölmesine, büyük kartonları düzleştirip mavi kafes konteynere atın.', AMB, [
    'Ders notu', 'Fotokopi kâğıdı', 'Broşür', 'El ilanı', 'Kâğıt afiş', 'Kitapçık', 'Katalog', 'Spirali çıkarılmış defter', 'Not kâğıdı', 'Pencereli zarf', 'Kargo kutusu', 'Ayakkabı kutusu', 'Mısır gevreği kutusu', 'Karton çay kutusu', 'Diş macunu kutusu', 'Karton yumurta kolisi', 'Karton kek kutusu',
    'Pasta kutusu', 'Kâğıt alışveriş poşeti', 'Kese kâğıdı', 'Temiz simit kâğıdı', 'Kâğıt un çuvalı', 'Tuvalet kâğıdı rulosu göbeği', 'Havlu kâğıt rulosu göbeği',
    'Karton bardak zarfı', 'Takvim yaprağı', 'Kartvizit', 'Simsiz tebrik kartı', 'Yırtık eski kitap', 'Eski ders kitabı', 'Paket kâğıdı', 'Kraft kâğıt',
    'Karton dosya', 'Kâğıt menü', 'Temiz kâğıt amerikan servis', 'Kâğıt oyun kartı', 'Bulmaca dergisi', 'Karton kalem kutusu', 'Karton ilan panosu kâğıdı',
    'Kâğıt kahve filtresi kutusu', 'Karton bisküvi kutusu', 'Karton çikolata kutusu', 'Karton deterjan kutusu', 'Karton oyuncak kutusu', 'Elektronik eşya karton kutusu',
    'Taşınma kolisi', 'Karton ambalaj köşebendi', 'Kâğıt kurdele', 'Karton tüp (poster tüpü)',
  ]],
  ['plastik', 'Plastik ambalaj ve sert plastik eşya. Boşaltıp kabaca durulayın; plastik kutusuna ya da kampüsteki 3 bölmeli ünitenin sarı bölmesine atın.', AMB, [
    'Şampuan kapağı', 'Deterjan kapağı', 'Plastik saklama kabı', 'Plastik kova', 'Plastik leğen', 'Plastik sepet', 'Plastik elbise askısı', 'Şeffaf poşet dosya',
    'Plastik klasör', 'Plastik kalemlik', 'Plastik cetvel', 'Kargo poşeti', 'Balonlu naylon|patpat', 'Temiz streç film', 'Market poşeti', 'Ekmek poşeti',
    'Kıyafet ambalaj poşeti', 'Yumuşatıcı şişesi', 'Cam sil şişesi', 'Yüzey temizleyici şişesi', 'Plastik krem tüpü', 'Plastik süt kovası', 'Plastik yağ bidonu',
    'Plastik ayran şişesi kapağı', 'Plastik çiçek saksısı', 'Plastik fide viyolü', 'Plastik meyve kasası', 'Plastik ayakkabı kutusu', 'Plastik oyuncak (pilsiz)',
    'Plastik tarak', 'Plastik saç fırçası', 'Plastik sabunluk', 'Plastik diş fırçası kabı', 'Plastik buzdolabı poşeti (temiz)', 'Plastik zip kilitli poşet (temiz)',
    'Plastik çamaşır mandalı', 'Plastik huni', 'Plastik süzgeç', 'Plastik kesme tahtası', 'Plastik matara',
  ]],
  ['genel', 'Geri dönüştürülemeyen ya da kirlenmiş atık; genel atık kutusuna ya da kampüsteki 3 bölmeli ünitenin gri bölmesine atın.', GENEL, [
    'Sakız', 'Sigara izmariti', 'Kullanılmış yüz maskesi', 'Tek kullanımlık eldiven (kullanılmış)', 'Diş ipi', 'Kulak çubuğu|pamuklu çubuk', 'Hijyenik ped',
    'Bebek bezi', 'Kedi kumu', 'Kirli toz bezi', 'Süpürge toz torbası', 'Sakız ambalajı', 'Çikolata ambalajı (metalize)', 'Plastik kahve kapsülü',
    'Karbon kâğıdı', 'Fotoğraf kâğıdı', 'Laminasyonlu kâğıt', 'Simli karton', 'Etiket arkalığı (silikonlu kâğıt)', 'Yapışkan bant', 'Mum artığı',
    'Tükenmez kalem', 'Kurşun kalem', 'Silgi', 'Keçeli kalem', 'Fosforlu kalem', 'Pastel boya', 'Oyun hamuru', 'Kirli kâğıt havlu', 'Plastik pipet',
    'Tahta dondurma çubuğu', 'Kürdan', 'Tahta çubuk (şiş)', 'Yanmış kibrit', 'Kullanılmış yara bandı', 'Pamuk (kullanılmış)', 'Makyaj pamuğu',
    'Kullanılmış tıraş bıçağı (kapaklı)', 'Toz şeker poşeti (kâğıt-plastik)', 'Kirli tek kullanımlık tabak', 'Kirli tek kullanımlık çatal',
    'Tuz paketi (porsiyonluk)', 'Ketçap paketi (porsiyonluk)', 'Islak mendil (kullanılmış)', 'Kâğıt havlu (yağlı)', 'Sünger (bulaşık)', 'Bulaşık teli',
  ]],
  ['e_atik', 'Elektrikli ve elektronik atık: değerli metal ve zararlı madde içerir. Pilini çıkarın (pil kutusuna), cihazı elektronik atık kutusuna ya da kampüsteki mobil atık getirme merkezine bırakın.', AEEE, [
    'Kablosuz kulaklık', 'Kulaklık kablosu', 'Telefon şarj aleti', 'USB kablo', 'Kablosuz fare', 'Klavye', 'Web kamerası', 'Bluetooth hoparlör', 'Akıllı saat',
    'Akıllı bileklik', 'Tablet', 'E-kitap okuyucu', 'Hesap makinesi', 'Elektrikli diş fırçası', 'Saç kurutma makinesi', 'Saç düzleştirici',
    'Tıraş makinesi', 'Epilatör', 'Su ısıtıcısı|kettle', 'Tost makinesi', 'El blenderi', 'Mikser', 'Kahve makinesi', 'Ütü', 'Elektronik mutfak tartısı',
    'Dijital termometre', 'Masa lambası', 'Modem', 'Harici disk', 'Oyun kolu', 'Oyun konsolu', 'Drone', 'Fotoğraf makinesi',
    'Telsiz', 'Radyo', 'Pilli çalar saat', 'Uzatma kablosu', 'Priz adaptörü', 'Laptop şarj adaptörü', 'Bilgisayar faresi (kablolu)', 'Yazıcı (küçük)',
    'Tarayıcı (scanner)', 'Projektör', 'Elektrikli süpürge (el tipi)', 'Saç maşası', 'Elektrikli battaniye', 'LED şerit', 'Akıllı ev prizi',
  ]],
  ['pil', 'Pil ağır metal ve kimyasal içerir; toprağa ve suya karışmaması için pil toplama kutusuna ya da kampüsteki mobil atık getirme merkezine bırakın. Lityum pillerin kutuplarını bantlayın.', PIL, [
    'Kalem pil|AA pil', 'İnce kalem pil|AAA pil', 'Düğme pil|saat pili', 'Şarjlı kalem pil', '9 volt pil', 'Telefon bataryası',
    'Kumanda pili', 'İşitme cihazı pili', 'Oyuncak pili', 'Elektronik sigara bataryası', 'Kablosuz kulaklık bataryası', 'Akıllı saat bataryası', 'Tablet bataryası', 'El feneri pili', 'Tartı pili', 'Araba anahtarı pili',
  ]],
  ['tekstil', 'Tekstil. Kullanılabilir durumdaysa bağışlayın; değilse tekstil kumbarasına verin (kampüste Lojmanlar / Batı Girişi\'nde). Geri dönüşüm kutularına atmayın.', TEKS, [
    'Tişört', 'Kot pantolon', 'Gömlek', 'Kazak', 'Mont', 'Ceket', 'Etek', 'Elbise', 'Eşofman', 'Şort', 'Pijama', 'Atkı', 'Bere', 'Örgü eldiven',
    'Temiz çift çorap', 'Ayakkabı (çift)', 'Spor ayakkabı', 'Terlik', 'Bot', 'Kumaş çanta', 'Sırt çantası', 'Deri kemer', 'Nevresim', 'Yastık kılıfı',
    'Çarşaf', 'Havlu', 'Perde', 'Battaniye', 'Kumaş masa örtüsü', 'Kumaş parçası', 'Şapka', 'Kravat', 'Fular', 'Mayo', 'Yağmurluk', 'Okul forması',
    'Bebek kıyafeti', 'Hırka', 'Yelek', 'Kaban',
  ]],
  ['ilac', 'Atık ilaç. Lavaboya, tuvalete ya da çöpe atmayın; ilaç kutusuyla birlikte eczanelerdeki atık ilaç kutusuna götürün.', ILAC, [
    'Ağrı kesici tablet', 'Antibiyotik şurubu', 'Göz damlası', 'Burun spreyi', 'İlaçlı krem tüpü', 'Merhem', 'Vitamin tableti', 'Takviye kapsül',
    'Öksürük şurubu', 'Fitil', 'Kırılmamış ampul ilaç', 'Doğum kontrol hapı', 'Bitkisel ilaç', 'Ateş düşürücü şurup', 'Alerji ilacı', 'Mide ilacı', 'Yarım kalmış ilaç kutusu', 'Bozulmuş toz ilaç',
  ]],
  ['atik_yag', 'Bitkisel atık yağ. Lavaboya dökmeyin, suyu ve gideri kirletir. Soğuyunca plastik şişeye doldurup atık yağ toplama noktasına ya da kampüsteki mobil atık getirme merkezine verin.', YAG, [
    'Kullanılmış ayçiçek yağı', 'Bozulmuş zeytinyağı', 'Kullanılmış fındık yağı', 'Kullanılmış mısır yağı', 'Közlenmiş biber kavanozu yağı|kavanoz yağı', 'Tava yağı', 'Fritöz yağı', 'Kızarmış patates yağı', 'Bozulmuş sıvı yağ', 'Tarihi geçmiş sıvı yağ',
    'Hamsi tava yağı', 'Mücver yağı', 'Kavurma yağı (sıvı)', 'Tavuk kızartma yağı',
  ]],
  ['ozel', 'Tehlikeli ev kimyasalı. Kutusuyla, kapağı kapalı olarak belediyenin tehlikeli atık toplama noktasına götürün; lavaboya dökmeyin, evsel kutulara atmayın.', TEH, [
    'Dolu boya kutusu', 'Tiner', 'Vernik', 'Böcek ilacı', 'Fare zehiri', 'Çakmak gazı tüpü', 'Antifriz', 'Fren hidroliği',
    'Lavabo açıcı', 'Pas sökücü', 'Dolu sıvı yapıştırıcı', 'Dolu silikon tüpü', 'Kamp gazı kartuşu', 'Havuz kimyasalı', 'Tarım ilacı', 'Bitki ilacı (dolu)',
    'Akrilik boya (dolu)', 'Sprey boya (dolu)', 'Fotoğraf banyosu kimyasalı',
  ]],
  ['ozel', LAB, SA, [
    'Kullanılmış petri kabı', 'Laboratuvar pipet ucu', 'Laboratuvar eldiveni (kontamine)', 'Kırık deney tüpü', 'Boş kimyasal şişesi (laboratuvar)', 'Lam ve lamel',
    'Laboratuvar enjektörü', 'Agar artığı', 'Biyolojik numune artığı', 'Boyama çözeltisi artığı', 'Kullanılmış lateks eldiven (laboratuvar)', 'Laboratuvar kağıt havlusu (kimyasallı)',
    'Santrifüj tüpü', 'Mikrotüp|eppendorf tüpü', 'Kültür şişesi', 'Bisturi ucu|neşter', 'Kırık beher', 'Kırık erlen', 'Filtre kâğıdı (kimyasallı)', 'Parafilm',
  ]],
]
