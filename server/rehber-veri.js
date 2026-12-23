// Hazır rehber: rehber tablosu boşken bir kez yüklenir (db.js → rehberYukle), hepsi dogrulandi = 0.
// Kaynak: Türkiye mevzuatı ve yaygın belediye/sıfır atık uygulaması; biyoloji ekibi doğruladıkça panelden işaretlenir.
// Biçim: [kutu, gerekçe, kaynak, ['Ad|eş anlamlılar', ...]]

export const SA = 'Sıfır Atık Yönetmeliği (RG 12.07.2019, 30829), Çevre, Şehircilik ve İklim Değişikliği Bakanlığı'
export const AMB = 'Ambalaj Atıklarının Kontrolü Yönetmeliği; Sıfır Atık Yönetmeliği (RG 30829)'
export const PIL = 'Atık Pil ve Akümülatörlerin Kontrolü Yönetmeliği (RG 31.08.2004, 25569); TAP Derneği'
export const AEEE = 'Atık Elektrikli ve Elektronik Eşyaların Kontrolü Yönetmeliği; Sıfır Atık Yönetmeliği (mor ekipman)'
export const YAG = 'Bitkisel Atık Yağların Kontrolü Yönetmeliği; Sıfır Atık Yönetmeliği (koyu mavi ekipman)'
export const ILAC = 'Sıfır Atık Yönetmeliği (atık ilaç: beyaz ekipman, eczaneler)'
export const TEH = 'Atık Yönetimi Yönetmeliği (tehlikeli atıklar); Sıfır Atık Yönetmeliği'
export const TEKS = 'Sıfır Atık Yönetmeliği (tekstil: pembe ekipman)'
export const GENEL = 'Sıfır Atık Yönetmeliği; yaygın belediye ayrıştırma uygulaması'

export const REHBER_GRUPLARI = [
  // ---------------- PLASTİK ----------------
  ['plastik', 'PET plastik şişe. İçini boşaltın, mümkünse ezin; kapağıyla birlikte plastik kutusuna atın.', AMB, [
    'Su şişesi|pet şişe, plastik şişe, küçük su', 'Büyük su şişesi|1,5 litre su, 5 litre su, bidon su', 'Gazlı içecek şişesi|kola şişesi, gazoz pet, meşrubat',
    'Ayran şişesi|plastik ayran', 'Meyve suyu plastik şişesi', 'Soğuk çay şişesi|ice tea', 'Sporcu içeceği şişesi', 'Enerji içeceği plastik şişesi',
    'Limonata şişesi', 'Şalgam plastik şişesi|şalgam suyu', 'Kefir şişesi', 'Plastik süt şişesi', 'Sirke plastik şişesi', 'Limon sosu şişesi',
    'Nar ekşisi plastik şişesi', 'Soya sosu plastik şişesi', 'Boş sıvı yağ şişesi|ayçiçek yağı şişesi, plastik yağ şişesi', 'Boş zeytinyağı plastik şişesi',
    'Sade soda plastik şişesi', 'Aromalı su şişesi', 'Protein içeceği şişesi', 'Smoothie şişesi', 'Soğuk kahve plastik şişesi', 'Boza plastik şişesi',
    'Kolonya plastik şişesi|kolonya', 'Mineralli su plastik şişesi', 'Bebek suyu şişesi', 'Plastik içecek şişesi kapağı|şişe kapağı, pet kapak',
  ]],
  ['plastik', 'Plastik gıda ambalajı. Yiyecek artığını boşaltıp kabaca durulayın; kuru hâlde plastik kutusuna atın.', AMB, [
    'Yoğurt kabı|yoğurt kovası', 'Ayran bardağı|kapaklı ayran', 'Dondurma kabı|dondurma kutusu', 'Plastik peynir kutusu|beyaz peynir kabı',
    'Zeytin plastik kabı|zeytin kutusu', 'Hazır yemek plastik kabı|paket servis kabı, take away kap', 'Salata kabı', 'Meyve kasesi (plastik)|meyve kabı',
    'Plastik tatlı kabı|tatlı kutusu', 'Sos kabı|ketçap kabı, küçük sos kabı', 'Reçel plastik kabı', 'Bal plastik kavanozu', 'Margarin kutusu',
    'Tereyağı plastik kabı', 'Krem peynir kabı', 'Labne kabı', 'Puding kabı', 'Sütlaç kabı', 'Plastik humus kabı', 'Cacık kabı',
    'Plastik çilek kutusu|çilek kabı, meyve sepeti plastik', 'Domates plastik kutusu|cherry domates kutusu', 'Mantar plastik kabı',
    'Hazır salata plastik kutusu', 'Plastik sandviç kutusu', 'Plastik kek kutusu', 'Plastik kurabiye tepsisi|bisküvi tepsisi, kurabiye iç tepsi',
    'Çikolata kutusu plastik iç tepsi', 'Yumurta plastik viyolü', 'Plastik et tabağı (yıkanmış)|şeffaf et kabı', 'Hazır çorba plastik bardağı',
    'Kapaklı plastik bardak (soğuk içecek)|frozen bardağı, milkshake bardağı', 'Plastik bardak kapağı|kahve kapağı', 'Su bardağı (plastik, kapaklı)|kapaklı su',
    'Plastik baharat kutusu', 'Tuz plastik şişesi|tuzluk ambalajı', 'Plastik ketçap şişesi', 'Plastik mayonez şişesi', 'Plastik hardal şişesi',
    'Bal plastik şişesi|sıkma bal', 'Çikolata kreması plastik kavanozu|fındık kreması kabı', 'Fıstık ezmesi plastik kavanozu', 'Plastik tahin kavanozu',
    'Pekmez plastik şişesi', 'Lokum plastik kutusu', 'Plastik sakız kutusu', 'Şekerleme plastik kutusu', 'Kuruyemiş plastik kutusu', 'Plastik bebek maması kabı',
    'Kahve kreması plastik kabı', 'Mısır gevreği iç poşeti (plastik)', 'Plastik pipet ambalajı', 'Hazır makarna plastik kabı', 'Erişte bardağı (plastik)|noodle kabı',
  ]],
  ['plastik', 'Plastik kozmetik ve temizlik ambalajı. İçini tamamen boşaltın; pompa ve kapak plastikse birlikte atabilirsiniz.', AMB, [
    'Şampuan şişesi', 'Duş jeli şişesi', 'Sıvı sabun şişesi|el sabunu', 'Bulaşık deterjanı şişesi', 'Çamaşır suyu şişesi (boş)|çamaşır suyu, klor şişesi',
    'Yumuşatıcı şişesi', 'Sıvı çamaşır deterjanı şişesi', 'Yüzey temizleyici şişesi', 'Cam temizleyici şişesi|camsil', 'Kireç çözücü şişesi',
    'Banyo temizleyici şişesi', 'Lavabo açıcı şişesi (boş)', 'Saç kremi şişesi', 'Vücut losyonu şişesi', 'El kremi tüpü', 'Yüz kremi plastik kavanozu',
    'Güneş kremi tüpü', 'Deodorant roll-on', 'Tonik şişesi', 'Misel su şişesi', 'Ağız gargarası şişesi', 'Bebek şampuanı şişesi', 'Makyaj temizleyici şişesi',
    'Diş macunu tüpü|macun', 'Saç jölesi kabı|jöle', 'Wax kabı|saç waxı', 'Tıraş jeli tüpü', 'Vazelin plastik kabı', 'Islak mendil plastik kapağı',
    'Bulaşık makinesi parlatıcısı şişesi', 'Tablet deterjan plastik kutusu', 'Toz deterjan plastik kovası', 'Ütü suyu şişesi', 'Halı şampuanı şişesi',
    'Mobilya cilası plastik şişesi', 'Sprey tetikli şişe|sprey başlık, tetikli pompa', 'Köpük sabun şişesi', 'El dezenfektanı şişesi (boş)|dezenfektan, kolonya jel',
    'Kontakt lens solüsyonu şişesi', 'Saç boyası oksidan şişesi (boş, durulanmış)', 'Kedi kumu plastik kovası', 'Oto şampuanı şişesi', 'Kova tipi boya dışı ambalaj (temiz)|temiz plastik kova',
  ]],
  ['plastik', 'Temiz ve kuru plastik poşet ve ambalaj filmi plastik kutusuna. Yiyecek veya yağ bulaşmışsa genel atığa.', AMB, [
    'Market poşeti|naylon poşet, poşet', 'Ekmek naylon poşeti', 'Meyve sebze poşeti|manav poşeti', 'Streç film (temiz)|streç, yapışkan film',
    'Kargo poşeti|kargo naylonu, e-ticaret poşeti', 'Balonlu naylon|kabarcıklı naylon, patpat', 'Kuru temizleme naylonu', 'Ambalaj naylonu',
    'Su paketi naylonu|6lı su ambalajı, koli naylonu', 'Tuvalet kâğıdı ambalaj naylonu', 'Kâğıt havlu ambalaj naylonu', 'Peçete ambalaj naylonu',
    'Dergi naylonu', 'Mağaza poşeti (plastik)', 'Kilitli poşet (temiz)|ziplock', 'Buzdolabı poşeti (temiz)', 'Kullanılmamış çöp poşeti',
    'Mobilya koruma naylonu', 'Yatak ambalaj naylonu', 'Elektronik cihaz koruma poşeti (şeffaf)', 'Giysi ambalaj poşeti|tişört poşeti',
    'Bebek bezi ambalaj naylonu', 'Hijyenik ped ambalaj naylonu', 'Kedi köpek maması dış naylonu (temiz)', 'Gübre/toprak torbası (boşaltılmış, temiz)',
    'Şeffaf plastik dosya|poşet dosya, şeffaf dosya', 'Asetat kapak|şeffaf kapak', 'Plastik klasör kılıfı',
  ]],
  ['plastik', 'Sert plastik eşya. Temizse plastik kutusuna; kutuya sığmayacak kadar büyükse belediyenin atık getirme merkezine götürün.', SA, [
    'Plastik kova', 'Plastik leğen', 'Plastik sepet', 'Plastik askı|elbise askısı', 'Plastik saklama kabı|tupperware, saklama kutusu', 'Plastik sürahi',
    'Plastik kesme tahtası', 'Plastik saksı', 'Plastik kasa|meyve kasası', 'Plastik bardak (sert, tekrar kullanılabilir)', 'Plastik matara', 'Plastik tabak (sert)',
    'Plastik çamaşır mandalı|mandal', 'Plastik huni', 'Plastik süzgeç', 'Plastik buz kalıbı', 'Plastik tabure', 'Plastik kalemlik', 'Plastik cetvel',
    'Plastik gönye|iletki', 'Plastik dosya kutusu', 'Plastik CD kutusu', 'Plastik çekmece düzenleyici', 'Plastik ilaç kutusu (boş)|haftalık ilaç kutusu',
    'Plastik kalem kutusu', 'Plastik tarak', 'Plastik saç fırçası|saç fırçası', 'Plastik ayakkabı çekeceği', 'Plastik yemek tepsisi|kafeterya tepsisi',
    'Plastik mezura kabı', 'Plastik bidon (temiz)', 'Plastik damacana|19 litre damacana, damacana su', 'Plastik ölçü kaşığı', 'Plastik spatula',
    'Bilgisayar dışı plastik oyuncak (pilsiz)|oyuncak, lego', 'Plastik kumbara', 'Plastik çerçeve',
  ]],
  ['genel', 'Metal kaplı çok katmanlı (metalize) ambalaj. Katmanlar ayrıştırılamadığı için geri dönüşüm kutusuna atılmaz.', GENEL, [
    'Cips paketi|cips', 'Çikolata ambalajı|gofret ambalajı, çikolata kâğıdı', 'Bisküvi ambalajı', 'Kraker paketi', 'Kuruyemiş metalize paketi|çekirdek paketi',
    'Kahve paketi (valfli)|filtre kahve paketi, çekirdek kahve paketi', 'Hazır çorba paketi', 'Kurabiye paketi', 'Şekerleme ambalajı|şeker kâğıdı',
    'Sakız ambalajı', 'Granola bar ambalajı|protein bar', 'Çubuk dondurma ambalajı', 'Kedi maması pouch|yaş mama poşeti', 'Hazır kahve stick ambalajı|3ü1 arada',
    'Ketçap mayonez saşesi|tek kullanımlık sos', 'Şampuan saşesi|numune saşe', 'Islak mendil paketi', 'Kek ambalajı', 'Pastane şekerleme ambalajı',
    'Hazır noodle paketi', 'Patlamış mısır paketi (mikrodalga)', 'Toz içecek paketi', 'Çay paket iç zarfı (metalize)', 'Puding/jöle toz paketi',
    'Bebek maması pouch|sıkma meyve püresi', 'Kahve kapsülü (plastik)|kapsül kahve', 'Vitamin poşeti', 'Meyve kurusu paketi', 'Kuru meyve metalize poşet',
    'Fırın poşeti', 'Hazır kek karışımı iç poşeti', 'Kurutulmuş et ambalajı|pastırma vakum', 'Vakumlu peynir ambalajı', 'Vakumlu şarküteri ambalajı|sucuk ambalajı, salam ambalajı',
    'Dondurulmuş gıda poşeti|donuk sebze poşeti', 'Çay sallama zarfı', 'Hediye paketi metalize kurdele|kurdele, simli kurdele', 'Balon (lateks/folyo)|balon',
  ]],
  ['genel', 'Tek kullanımlık veya kirlenmiş plastik. Yiyecek/vücut teması ya da karışık malzeme nedeniyle geri dönüştürülemez; genel atığa atın.', GENEL, [
    'Plastik çatal|tek kullanımlık çatal', 'Plastik kaşık', 'Plastik bıçak', 'Pipet|plastik pipet', 'Karıştırıcı çubuk|kahve karıştırıcı', 'Kürdan plastik kılıfı',
    'Yağlı plastik kap|yağlı yemek kabı', 'Yiyecek artığı olan plastik kap', 'Yağlı streç film|kirli streç', 'Kirli poşet|yağlı poşet', 'Tek kullanımlık eldiven|naylon eldiven, lateks eldiven, nitril eldiven',
    'Cerrahi maske|maske, yüz maskesi', 'Islak mendil|ıslak havlu', 'Bebek bezi|çocuk bezi, hasta bezi', 'Hijyenik ped|ped, günlük ped', 'Tampon',
    'Diş fırçası|eski diş fırçası', 'Diş ipi', 'Kulak çubuğu|pamuklu çubuk', 'Tek kullanımlık tıraş bıçağı|jilet', 'Kontakt lens|lens', 'Plastik bone',
    'Sigara izmariti|izmarit, sigara filtresi', 'Sakız|çiklet', 'Yara bandı', 'Pamuk (kullanılmış)', 'Makyaj pamuğu', 'Makyaj süngeri', 'Bulaşık süngeri|sünger, tel bulaşık teli',
    'Plastik bulaşık fırçası', 'Plastik pipetli içecek kapağı (kirli)', 'Köpük kulak tıkacı|kulak tıkacı', 'Ojeli pamuk', 'Hazır yemek sos kabı (kirli)',
    'Plastik oyun kartı', 'Kredi kartı / kimlik kartı|banka kartı, öğrenci kartı (iptal edilmiş, kesilmiş)', 'Plastik kamp tabağı (kirli)', 'Kullanılmış poşet çay ipi|çay poşeti ipi',
    'Plastik çiçek|yapay çiçek', 'Silikon kalıp', 'Silikon bilezik', 'Kauçuk eldiven|bulaşık eldiveni', 'Lastik bant|paket lastiği', 'Plastik fermuar', 'Köpük (sünger) yastık dolgusu',
  ]],
  ['genel', 'Köpük (EPS/strafor) gıda kabı. Yiyecek bulaştığı ve ayrı toplanmadığı için genel atığa atın.', GENEL, [
    'Köpük tabak|strafor tabak', 'Köpük bardak|strafor bardak', 'Köpük yemek kabı|strafor kap, köpük paket servis', 'Köpük et tavuk tabağı', 'Köpük balık kasası',
    'Köpük dondurma kabı', 'Köpük yumurta kutusu', 'Köpük meyve filesi|meyve koruma filesi', 'Köpük pizza altlığı', 'Köpük kek tabağı',
  ]],
  ['ozel', 'Büyük, temiz ambalaj köpüğü (strafor). Kampüs kutularına sığmaz; belediyenin atık getirme merkezine ya da satıcıya geri verin.', SA, [
    'Beyaz eşya strafor koruması|strafor köşebent', 'Televizyon kutusu straforu', 'Bilgisayar kutusu straforu', 'Strafor köpük levha|yalıtım köpüğü',
    'Strafor ambalaj tanesi|köpük cips, ambalaj dolgusu',
  ]],

  // ---------------- KAĞIT ----------------
  ['kagit', 'Kâğıt. Kuru ve temizse kâğıt kutusuna; ataş ve zımba teli kalabilir, plastik kapak ve spiral çıkarılmalı.', SA, [
    'A4 kâğıt|fotokopi kâğıdı, beyaz kâğıt', 'Müsvedde kâğıt|karalama kâğıdı', 'Ders notu|fotokopi', 'Sınav kâğıdı (kişisel bilgi içermeyen)',
    'Ödev kâğıdı', 'Defter (spirali çıkarılmış)|spiralli defter, okul defteri', 'Telli defter', 'Not kâğıdı|not kağıdı', 'Yapışkan not kâğıdı|post-it',
    'Broşür', 'El ilanı|flyer', 'Afiş|poster', 'Gazete', 'Dergi', 'Katalog', 'Kitap (ciltsiz)|eski kitap', 'Ciltli kitap (cilt çıkarılmış)', 'Telefon rehberi',
    'Zarf|mektup zarfı', 'Pencereli zarf', 'Kraft zarf|kahverengi zarf', 'Kâğıt poşet|kese kâğıdı', 'Un kâğıt torbası', 'Şeker kâğıt torbası', 'Kâğıt kese|simit kesesi',
    'Renkli kâğıt|elişi kâğıdı', 'Fon kartonu', 'Takvim (spiralsiz)|duvar takvimi', 'Masa takvimi kâğıdı', 'Ajanda içi sayfaları', 'Kâğıt etiket',
    'Kitap ayracı (kâğıt)', 'Davetiye (simsiz)', 'Kartvizit|kart vizit', 'Kâğıt bilet (termal olmayan)|tiyatro bileti', 'Menü kâğıdı', 'Mektup', 'Kâğıt harita',
    'Kroki kâğıdı|eskiz kâğıdı', 'Aydınger kâğıdı', 'Milimetrik kâğıt', 'Teknik çizim kâğıdı', 'Tez/rapor taslağı (kişisel bilgi içermeyen)', 'Kâğıt dosya|karton dosya',
    'Kâğıt kalem kutusu', 'Kâğıt havlu rulosu kartonu|rulo içi', 'Tuvalet kâğıdı rulo kartonu', 'Kâğıt bardak tutacağı|kahve tutacağı',
    'Kâğıt peçete (temiz, kullanılmamış)', 'Kâğıt hediye paketi (simsiz)|hediye kâğıdı', 'Gazete eki', 'Kuşe kâğıt|parlak dergi', 'Okul kitabı', 'Sözlük',
    'Bulmaca dergisi', 'Kullanılmış zarf', 'Fiyat listesi', 'Kâğıt kupon', 'Kâğıt makbuz (termal olmayan)', 'Fatura (matbu, termal olmayan)', 'Banka ekstresi (parçalanmış)',
    'Kâğıt kurdele', 'Origami kâğıdı', 'Çizim defteri|resim defteri', 'Kâğıt filtre ambalaj kutusu', 'Kâğıt sayfa ayracı', 'Kâğıt dosya ayıracı', 'Etiket arkası kâğıt (silikonsuz)',
  ]],
  ['kagit', 'Karton ambalaj. Düzleştirip yer kaplamayacak şekilde kâğıt kutusuna atın; bant ve köpüğü ayırın.', SA, [
    'Koli|karton kutu, koli kutusu', 'Kargo kutusu', 'Ayakkabı kutusu', 'Mısır gevreği kutusu', 'Çay karton kutusu', 'İlaç karton kutusu (ilaçsız)|ilaç kutusu',
    'Diş macunu kutusu', 'Parfüm kutusu', 'Kozmetik karton kutusu', 'Karton yumurta viyolü|yumurta kolisi, yumurta kartonu', 'Deterjan karton kutusu',
    'Kurabiye karton kutusu', 'Pizza kutusu (temiz kapak kısmı)', 'Pasta kutusu (temiz)', 'Oyuncak karton kutusu', 'Elektronik ürün kutusu|telefon kutusu',
    'Klasör (metal mekanizması çıkarılmış)', 'Karton tepsi (temiz)', 'Kâğıt mendil kutusu', 'Kibrit kutusu (boş)', 'Ekmek kutusu (karton)', 'Makarna karton kutusu',
    'Pirinç karton kutusu', 'Bulgur karton kutusu', 'Toz şeker karton kutusu', 'Küp şeker kutusu', 'Kakao karton kutusu', 'Puding karton kutusu',
    'Kek karışımı karton kutusu', 'Çikolata karton kutusu', 'Bisküvi karton kutusu', 'Hamburger karton kutusu (temiz)', 'Patates kızartması karton kabı (temiz)',
    'Kahve karton kutusu', 'Bitki çayı kutusu', 'Ampul karton kutusu', 'Pil karton ambalajı', 'Kalem karton kutusu', 'Mendil karton kutusu', 'Sabun karton kutusu',
    'Şampuan karton kutusu', 'Krem karton kutusu', 'Saç boyası karton kutusu', 'Lens karton kutusu', 'Vitamin karton kutusu', 'Kâğıt havlu karton paketi',
    'Mukavva|kalın karton', 'Oluklu mukavva', 'Karton levha', 'Kitap karton kapağı', 'Karton silindir|poster tüpü', 'Kumaş topu kartonu', 'Hediye karton kutusu',
    'Takı karton kutusu', 'Saat karton kutusu', 'Kalıp sabun kutusu', 'Deterjan tablet karton kutusu', 'Karton bardak kutusu', 'Ayakkabı içi karton dolgu', 'Gömlek içi karton',
    'Karton askılık etiketi', 'Karton bavul etiketi', 'Karton oyun kartı|iskambil', 'Yapboz kartonu|puzzle', 'Karton menü', 'Dondurulmuş gıda karton kutusu',
  ]],
  ['kagit', 'Karton içecek kutusu (kompozit). Kampüste ayrı kompozit kutusu yok; boşaltın, pipeti içine itip düzleştirerek kâğıt kutusuna atın. Belediyeniz farklı kutu istiyorsa ona uyun.', 'Sıfır Atık Yönetmeliği (kompozit: turkuaz ekipman); Tetra Pak Türkiye geri dönüşüm önerileri', [
    'Süt kutusu|karton süt, uht süt', 'Meyve suyu kutusu|karton meyve suyu', 'Karton ayran kutusu', 'Krema kutusu|sıvı krema', 'Domates püresi karton kutusu|passata',
    'Kakaolu süt kutusu', 'Bitki sütü kutusu|badem sütü, yulaf sütü, soya sütü', 'Soğuk çay karton kutusu', 'Hazır çorba karton kutusu', 'Laktozsuz süt kutusu',
    'Küçük karton içecek (pipetli)|pipetli süt', 'Karton su kutusu', 'Karton nektar kutusu', 'Karton beşamel sos kutusu', 'Karton bebek sütü kutusu',
  ]],
  ['genel', 'Kâğıt gibi görünür ama geri dönüştürülemez: plastik kaplı, yağlı/kirli ya da kimyasal kaplamalı. Genel atığa atın.', GENEL, [
    'Kâğıt bardak|karton bardak, çay bardağı karton, kahve bardağı', 'Kâğıt tabak (plastik kaplı)|karton tabak', 'Kullanılmış peçete|kirli peçete',
    'Kullanılmış kâğıt havlu|el kurulama kâğıdı', 'Kullanılmış kâğıt mendil|selpak', 'Kullanılmış tuvalet kâğıdı', 'Yağlı pizza kutusu|pizza kartonu',
    'Termal fiş|market fişi, pos fişi, fiş', 'Kredi kartı slipi|pos slipi', 'Termal otopark bileti', 'Termal kargo etiketi|kargo barkodu', 'Sıra numarası fişi',
    'Termal yazar kasa rulosu', 'Fotoğraf|fotoğraf kâğıdı', 'Mumlu kâğıt', 'Yağlı kâğıt|pişirme kâğıdı, fırın kâğıdı', 'Simli hediye paketi|yaldızlı kâğıt, parlak hediye kâğıdı',
    'Simli tebrik kartı|simli kart', 'Karbon kâğıdı', 'Duvar kâğıdı', 'Çıkartma|sticker, etiket kâğıdı (yapışkanlı)', 'Laminasyonlu kâğıt|plastik kaplı kâğıt',
    'Islanmış kâğıt', 'Yiyecek bulaşmış kâğıt', 'Kahve filtresi (kullanılmış)|filtre kâğıdı', 'Çay poşeti|poşet çay', 'Dondurma külahı kâğıdı', 'Hamburger yağlı kâğıdı',
    'Döner/dürüm kâğıdı (yağlı)|dürüm kâğıdı', 'Simit kesesi (yağlı)', 'Börek kâğıdı (yağlı)', 'Kek kalıbı kâğıdı|muffin kâğıdı', 'Kâğıt pipet', 'Karton çubuk dondurma',
    'Kibrit|kullanılmış kibrit', 'Tıraş bıçağı karton (yağlı)', 'Kaplamalı oyun kartı', 'Kâğıt maske (boyalı)', 'Etiket rulosu silikon kâğıdı|etiket arkası', 'Parşömen kâğıdı',
    'Boya bulaşmış kâğıt', 'Yapıştırıcılı kâğıt', 'Kâğıt yer altlığı (kirli)|amerikan servis', 'Dondurulmuş gıda karton (buz kaplı)', 'Kediler için karton kum',
  ]],

  // ---------------- CAM ----------------
  ['cam', 'Cam şişe ve kavanoz. Boşaltın, kapağını çıkarın (metal kapak metal kutusuna); cam kutusuna atın.', SA, [
    'Cam su şişesi', 'Maden suyu şişesi|soda şişesi, maden suyu', 'Cam gazoz şişesi', 'Cam meyve suyu şişesi', 'Cam süt şişesi', 'Cam içecek şişesi|cam şişe',
    'Reçel kavanozu', 'Bal kavanozu', 'Turşu kavanozu', 'Zeytin kavanozu', 'Salça kavanozu', 'Bebek maması kavanozu', 'Sos kavanozu|pesto kavanozu',
    'Cam sirke şişesi', 'Cam zeytinyağı şişesi', 'Kolonya cam şişesi', 'Parfüm şişesi (pompası çıkarılmış)', 'Boş cam şurup şişesi', 'Kahve kavanozu|hazır kahve kavanozu',
    'Cam yoğurt kavanozu', 'Mum kavanozu (boşaltılmış)', 'Baharat cam kavanozu', 'Cam ketçap şişesi', 'Cam meşrubat şişesi', 'Cam enerji içeceği şişesi',
    'Cam soğuk çay şişesi', 'Cam şalgam şişesi', 'Cam nar ekşisi şişesi', 'Cam limon suyu şişesi', 'Cam vanilya şişesi|aroma şişesi', 'Cam kapari kavanozu',
    'Cam közlenmiş biber kavanozu', 'Cam fasulye kavanozu', 'Cam nohut kavanozu', 'Cam mantar kavanozu', 'Cam tahin kavanozu', 'Cam pekmez şişesi',
    'Cam kozmetik kavanozu|krem kavanozu cam', 'Cam esans şişesi|uçucu yağ şişesi', 'Cam kombucha şişesi', 'Cam smoothie şişesi', 'Cam kefir şişesi',
    'Cam ayran şişesi', 'Cam süs şişesi (kapaksız)', 'Cam sos şişesi', 'Cam kahve şurubu şişesi', 'Cam meyve şurubu şişesi', 'Cam çay kavanozu',
  ]],
  ['genel', 'Ambalaj camı değildir; erime sıcaklığı ve bileşimi farklı olduğu için cam kutusuna atılmaz. Kırıksa kâğıda sarıp genel atığa atın.', GENEL, [
    'Kırık içme bardağı|cam bardak, su bardağı cam, çay bardağı cam', 'Kırık ayna|ayna', 'Pyrex|fırın kabı, ısıya dayanıklı cam, borcam',
    'Kristal bardak|kristal', 'Seramik tabak|seramik', 'Porselen tabak|porselen', 'Kupa|seramik kupa, mug', 'Fincan|kahve fincanı, çay fincanı',
    'Çömlek|toprak kap, güveç', 'Akkor ampul|klasik ampul, flamanlı ampul', 'Halojen ampul', 'Gözlük camı', 'Saat camı', 'Cam vazo (kırık)|vazo',
    'Opal cam tabak|duralex', 'Cam kesme tahtası', 'Cam tencere kapağı', 'Cam fanus', 'Mikrodalga cam tabağı', 'Fırın camı', 'Kırık pencere camı (küçük parça)',
    'Seramik fayans parçası|fayans', 'Lavabo seramiği parçası', 'Biblo|seramik biblo, porselen biblo', 'Cam süs eşyası|yılbaşı süsü cam', 'Mozaik cam', 'Ayna parçası',
    'Cam tırnak törpüsü', 'Kum saati', 'Kar küresi', 'Çay demliği cam', 'Cam kahve presi haznesi|french press', 'Cam çaydanlık', 'Cam şamdan',
    'Bardak altlığı (seramik)', 'Seramik saksı|toprak saksı', 'Kiremit parçası', 'Tuğla parçası (küçük)',
  ]],
  ['ozel', 'Büyük düz cam ve ayna. Kampüs kutusuna sığmaz ve yaralayabilir; bina görevlisine haber verin ya da belediye atık getirme merkezine götürün.', SA, [
    'Pencere camı|cam levha', 'Boy aynası', 'Cam masa tablası|cam sehpa', 'Duşakabin camı', 'Araç camı|ön cam', 'Akvaryum', 'Vitrin camı', 'Tablo camı|çerçeve camı (büyük)',
  ]],

  // ---------------- METAL ----------------
  ['metal', 'Metal ambalaj. Boşaltıp kabaca durulayın, mümkünse ezin; metal kutusuna atın.', AMB, [
    'İçecek kutusu|kola kutusu, alüminyum kutu, teneke kutu', 'Enerji içeceği kutusu', 'Soda kutusu (metal)', 'Soğuk kahve metal kutusu', 'Konserve kutusu|konserve',
    'Ton balığı kutusu|ton balığı', 'Mısır konservesi', 'Bezelye konservesi', 'Fasulye konservesi', 'Domates konservesi', 'Meyve konservesi|şeftali konservesi',
    'Sardalya kutusu', 'Kedi köpek maması konservesi', 'Salça tenekesi', 'Kahve tenekesi', 'Bisküvi teneke kutusu', 'Çay tenekesi', 'Boş yağ tenekesi|zeytinyağı tenekesi',
    'Lokum teneke kutusu', 'Şekerleme teneke kutusu', 'Bebek maması teneke kutusu|mama kutusu', 'Süt tozu tenekesi', 'Hazır yemek konservesi', 'Hummus konservesi',
    'Alüminyum folyo (temiz)|folyo, alüminyum kâğıt', 'Alüminyum tepsi (temiz)|folyo kap', 'Alüminyum yemek kabı (temiz)', 'Metal şişe kapağı|gazoz kapağı, kapsül kapak',
    'Kavanoz metal kapağı|metal kapak', 'Teneke açma halkası', 'Konserve kapağı (kenarı içe bükülmüş)', 'Alüminyum çay kapsülü', 'Alüminyum kahve kapsülü',
    'Alüminyum tüp (boş)|krem tüpü metal, salça tüpü', 'Metal pasta kalıbı (kâğıt)', 'Mum alüminyum kabı|tealight', 'Alüminyum yoğurt kapağı|folyo kapak',
    'Metal ayakkabı boyası kutusu (boş)', 'Metal kakao kutusu', 'Metal baharat kutusu', 'Metal ilaç kutusu (boş)', 'Metal hediye kutusu', 'Metal kalem kutusu|kalem tenekesi',
    'Bira kutusu|alüminyum bira', 'Metal süt kovası (boş)', 'Metal deodorant kapağı',
  ]],
  ['metal', 'Boş aerosol (sprey) kutusu. Tamamen boşsa delmeden, ezmeden metal kutusuna; içinde ürün kaldıysa ya da böcek ilacı/boya spreyiyse özel toplamaya verin.', AMB, [
    'Deodorant spreyi (boş)|deodorant', 'Saç spreyi (boş)', 'Saç köpüğü (boş)', 'Tıraş köpüğü (boş)', 'Krem şanti spreyi (boş)', 'Oda spreyi (boş)|oda kokusu',
    'Kuru şampuan spreyi (boş)', 'Güneş spreyi (boş)', 'Pişirme yağı spreyi (boş)', 'Mobilya parlatıcı spreyi (boş)', 'Kolonya spreyi metal (boş)',
    'Vücut spreyi (boş)', 'Ayak spreyi (boş)', 'Ütü kolası spreyi (boş)',
  ]],
  ['metal', 'Küçük metal eşya. Kutu ağzından giriyorsa metal kutusuna; keskin uçları bantlayın.', SA, [
    'Ataş', 'Zımba teli', 'Raptiye', 'Metal toplu iğne', 'Anahtar|eski anahtar', 'Metal çatal|çatal bıçak takımı', 'Metal kaşık', 'Metal bıçak (ucu sarılmış)',
    'Çivi', 'Vida', 'Somun cıvata|cıvata', 'Metal askı|tel askı', 'Metal kapak açacağı', 'Konserve açacağı', 'Metal tel', 'Metal klips|dosya klipsi, kıskaç',
    'Metal kalem', 'Metal kurşun kalem açacağı', 'Bozuk metal fermuar', 'Metal şişe açacağı', 'Metal çay süzgeci', 'Metal huni', 'Metal kurabiye kalıbı',
    'Metal mandal', 'Metal anahtarlık', 'Metal kemer tokası', 'Metal saç tokası|firkete', 'Metal klasör mekanizması', 'Spiral defter teli|defter spirali',
    'Metal tükenmez kalem gövdesi', 'Metal cetvel', 'Metal pergel', 'Metal tencere kapağı', 'Küçük metal tava (teflonsuz)', 'Metal süzgeç', 'Metal termos (boş)|çelik matara',
    'Metal kupa', 'Metal tabak', 'Metal kek kalıbı', 'Metal ızgara teli', 'Metal makas', 'Metal kilit|asma kilit', 'Metal menteşe', 'Metal kapı kolu',
    'Metal boru parçası (küçük)', 'Bakır tel parçası', 'Alüminyum profil parçası', 'Metal dolma kalem ucu', 'Metal madalya', 'Bozuk para gibi metal pul|metal pul',
  ]],
  ['ozel', 'Büyük metal eşya. Kampüs kutusuna sığmaz; hurdacıya ya da belediye atık getirme merkezine verin.', SA, [
    'Tencere|eski tencere', 'Teflon tava|yapışmaz tava', 'Düdüklü tencere', 'Metal sandalye', 'Metal raf', 'Bisiklet|eski bisiklet', 'Metal dolap', 'Metal radyatör',
    'Metal ütü masası', 'Metal kova (büyük)', 'Mangal', 'Metal korkuluk parçası', 'Metal karyola',
  ]],

  // ---------------- PİL ----------------
  ['pil', 'Pil ağır metal ve kimyasal içerir; toprağa ve suya karışmaması için pil kutusuna atın. Lityum pillerin uçlarını bantlayın.', PIL, [
    'Kalem pil|AA pil, pil', 'İnce kalem pil|AAA pil', 'Orta boy pil|C pil', 'Büyük boy pil|D pil', '9 volt pil|kare pil', 'Düğme pil|saat pili',
    'CR2032 pil|para pil', 'CR2025 pil', 'CR2016 pil', 'LR44 pil', 'LR41 pil', 'SR626 pil|saat pili gümüş', 'Şarjlı pil|şarj edilebilir pil, NiMH pil',
    'Lityum pil', 'Alkalin pil', 'Çinko karbon pil', 'Fotoğraf makinesi pili|kamera bataryası', 'Telefon bataryası (çıkarılmış)|telefon pili',
    'Dizüstü bilgisayar bataryası (çıkarılmış)|laptop bataryası', 'Kulaklık şarj pili', 'İşitme cihazı pili', 'Oyuncak pili', 'Kumanda pili',
    'Tartı pili|baskül pili', 'Araba anahtarı pili', 'El feneri pili', 'Şarjlı matkap bataryası|akülü matkap pili', 'Telsiz bataryası', 'Drone bataryası',
    'Kablosuz fare pili', 'Kablosuz klavye pili', 'Hesap makinesi pili', 'Tansiyon aleti pili', 'Şeker ölçüm cihazı pili', 'Termometre pili', 'Duman dedektörü pili',
    'Kapı zili pili', 'Duvar saati pili', 'Kol saati pili', 'Bisiklet lambası pili', 'Oyun kolu pili', 'Kamera pili (aksiyon kamerası)', 'Elektrikli diş fırçası bataryası (çıkarılmış)',
    'Tıraş makinesi bataryası (çıkarılmış)', 'Şişmiş pil|kabarmış batarya, şişen pil', 'Akan pil|sızdıran pil', 'Lityum iyon hücre|18650 pil', 'Düğme lityum pil',
    'Telefon yedek bataryası', 'Bebek telsizi pili',
  ]],
  ['ozel', 'Akü (kurşun asitli). Asit ve kurşun içerir, pil kutusuna sığmaz; satıcıya, servise ya da akü bayisine geri verin.', PIL, [
    'Araç aküsü|araba aküsü, akü', 'Motosiklet aküsü', 'UPS aküsü|kesintisiz güç kaynağı aküsü', 'Jeneratör aküsü', 'Elektrikli scooter bataryası',
    'Elektrikli bisiklet bataryası', 'Tekerlekli sandalye aküsü', 'Alarm paneli aküsü', 'Güneş enerjisi aküsü', 'Tekne aküsü', 'Forklift aküsü',
  ]],

  // ---------------- E-ATIK ----------------
  ['e_atik', 'Elektrikli ve elektronik atık: değerli metal ve zararlı madde içerir. Çıkarılabiliyorsa pilini ayırıp pil kutusuna, cihazı e-atık kutusuna atın; kişisel verilerinizi silin.', AEEE, [
    'Cep telefonu|telefon, akıllı telefon, eski telefon', 'Tablet', 'Dizüstü bilgisayar|laptop, notebook', 'Klavye', 'Fare|mouse', 'Kulaklık|kablolu kulaklık',
    'Kablosuz kulaklık|bluetooth kulaklık', 'Şarj aleti|şarj cihazı, şarj adaptörü', 'USB kablo|şarj kablosu', 'HDMI kablo', 'Uzatma kablosu|çoklu priz',
    'Adaptör|güç adaptörü', 'Hoparlör|bluetooth hoparlör', 'Fotoğraf makinesi|kamera', 'Kumanda (pili çıkarılmış)|uzaktan kumanda', 'Modem', 'Router',
    'USB bellek|flash bellek', 'Harici disk|harici hard disk', 'Hafıza kartı|SD kart', 'Hesap makinesi', 'Dijital saat', 'Akıllı saat', 'Akıllı bileklik|fitness bileklik',
    'Oyun konsolu', 'Oyun kolu|joystick, gamepad', 'Bilgisayar monitörü (küçük)', 'Web kamerası', 'Mikrofon', 'Saç kurutma makinesi|fön makinesi',
    'Saç düzleştirici|saç maşası', 'Tıraş makinesi', 'Epilasyon aleti', 'Elektrikli diş fırçası', 'Su ısıtıcısı|kettle', 'Tost makinesi', 'Mikser|el blenderi',
    'Blender', 'Ütü', 'Kahve makinesi', 'Türk kahvesi makinesi', 'Çay makinesi', 'Radyo', 'MP3 çalar', 'E-kitap okuyucu', 'Elektronik termometre|ateş ölçer',
    'Tansiyon aleti', 'Şeker ölçüm cihazı', 'Dijital tartı|baskül', 'Mutfak tartısı', 'LED ampul', 'Tasarruflu ampul|kompakt floresan', 'Floresan lamba|floresan tüp',
    'Masa lambası', 'LED şerit', 'Işıklı oyuncak', 'Elektronik oyuncak', 'Elektronik sigara|e-sigara, vape', 'Powerbank|taşınabilir şarj', 'Bilgisayar kasası',
    'Anakart', 'RAM bellek', 'Ekran kartı', 'İşlemci', 'Sabit disk|hard disk, SSD', 'Güç kaynağı (PSU)', 'Bilgisayar fanı', 'CD/DVD sürücü', 'Yazıcı (küçük)',
    'Tarayıcı|scanner', 'Projeksiyon cihazı', 'Akıllı ev cihazı|akıllı priz', 'Güvenlik kamerası', 'Bebek monitörü', 'Elektronik sözlük', 'GPS cihazı', 'Telsiz',
    'Kablosuz telefon|ev telefonu', 'Telefon kılıfı (ışıklı)', 'Selfie çubuğu (bluetooth)', 'Sanal gerçeklik gözlüğü|VR gözlük', 'Drone', 'Elektrikli süpürge (el tipi)',
    'Robot süpürge', 'Saç kesme makinesi', 'Elektrikli battaniye', 'Isıtıcı (küçük)|fanlı ısıtıcı', 'Vantilatör|fan', 'Nem alma cihazı (küçük)', 'Hava temizleyici (küçük)',
    'Elektrikli ızgara', 'Mikrodalga fırın (küçük)', 'Kesintisiz güç kaynağı (UPS, aküsüz)', 'Lehim makinesi', 'Elektrikli matkap (bataryasız)', 'Elektrikli tornavida',
    'Dijital fotoğraf çerçevesi', 'Kart okuyucu', 'USB hub|usb çoklayıcı', 'Ethernet kablosu|ağ kablosu', 'Ses kartı', 'Grafik tablet', 'Akıllı kalem', 'Laboratuvar elektronik cihazı (küçük)',
    'Mıknatıslı karıştırıcı (küçük)', 'Dijital multimetre', 'Pil şarj cihazı', 'Kablosuz şarj cihazı', 'Telefon tutucu (şarjlı)', 'Laser pointer|lazer işaretleyici',
    'Elektronik kart (devre kartı)|pcb, devre kartı', 'Telefon ekranı (kırık)|ekran parçası', 'Akıllı telefon kılıfı (bataryalı)', 'Elektrikli oyuncak araba',
    'Işıklı ayakkabı', 'Elektronik kol saati', 'Kulaklık amplifikatörü', 'Bluetooth adaptörü', 'Uydu alıcısı', 'TV kutusu|android tv box',
  ]],
  ['ozel', 'Büyük elektrikli eşya (beyaz eşya, televizyon). Kampüs kutusuna sığmaz; satıcıya iade edin ya da belediyenin e-atık toplama hizmetini çağırın.', AEEE, [
    'Buzdolabı', 'Çamaşır makinesi', 'Bulaşık makinesi', 'Fırın|ankastre fırın', 'Klima', 'Televizyon|tv', 'Büyük monitör', 'Masaüstü yazıcı (büyük)|fotokopi makinesi',
    'Derin dondurucu', 'Kurutma makinesi', 'Su sebili', 'Elektrikli süpürge', 'Şofben', 'Kombi', 'Termosifon', 'Davlumbaz', 'Sunucu kabini|server',
  ]],
  ['ozel', 'Yazıcı kartuşu ve toner tozu çevreye zararlıdır; satıcıya, üreticinin geri alım programına ya da fakültenin idari birimine teslim edin.', TEH, [
    'Toner kartuşu|toner', 'Mürekkep kartuşu|yazıcı kartuşu', 'Şerit kartuş (yazar kasa)', 'Atık toner kutusu', 'Drum ünitesi|tambur',
  ]],
  ['genel', 'Ayrı toplanmayan elektronik dışı medya. Veri içeriyorsa kırarak/çizerek genel atığa atın.', GENEL, [
    'CD|kompakt disk', 'DVD', 'Blu-ray disk', 'Disket', 'Video kaseti|vhs', 'Ses kaseti|kaset', 'CD kutusu kapağı (kırık)',
  ]],

  // ---------------- ÖZEL TOPLAMA ----------------
  ['ilac', 'Atık ilaç. Lavaboya, tuvalete ya da çöpe atmayın; ilaç kutusuyla birlikte eczanelerdeki atık ilaç kutusuna götürün.', ILAC, [
    'Süresi geçmiş ilaç|miadı dolmuş ilaç, eski ilaç', 'Kullanılmayan ilaç|artan ilaç', 'Antibiyotik', 'Ağrı kesici|ağrı kesici hap', 'Şurup (içi dolu)', 'İlaçlı krem|merhem',
    'Göz damlası', 'Burun spreyi (ilaçlı)', 'Vitamin hapı', 'Takviye kapsülü', 'Doğum kontrol hapı', 'Fitil', 'İnhaler|astım spreyi', 'Kulak damlası',
    'İlaç blister|hap şeridi (içinde ilaç kalmış)', 'Toz ilaç|saşe ilaç', 'Bitkisel ilaç', 'Hayvan ilacı|veteriner ilacı',
  ]],
  ['ozel', 'Kesici-delici tıbbi atık. Kapaklı sert bir kaba (boş plastik şişe) koyun; eczaneye ya da sağlık kuruluşuna teslim edin. Çöpe ve geri dönüşüme atmayın.', 'Tıbbi Atıkların Kontrolü Yönetmeliği; Sıfır Atık Yönetmeliği', [
    'Şırınga|enjektör', 'İğne ucu|insülin kalemi iğnesi', 'Lanset|şeker ölçüm iğnesi', 'İnsülin kalemi', 'Serum seti', 'Kan şekeri test çubuğu (kanlı)',
  ]],
  ['atik_yag', 'Bitkisel atık yağ. Lavaboya dökmeyin, suyu ve gideri kirletir. Soğuyunca plastik şişeye doldurup atık yağ toplama noktasına verin.', YAG, [
    'Kızartma yağı|kullanılmış yağ, atık yağ', 'Ayçiçek yağı (kullanılmış)', 'Zeytinyağı (kullanılmış)', 'Mısırözü yağı (kullanılmış)', 'Fındık yağı (kullanılmış)',
    'Kızartma tavası yağı', 'Konserve yağı|ton balığı yağı', 'Tereyağı kalıntısı (eritilmiş)', 'Margarin artığı', 'Fritöz yağı', 'Kavanoz dibindeki yağ', 'Kavurma yağı',
  ]],
  ['ozel', 'Motor yağı ve madeni yağ tehlikeli atıktır; servise ya da akaryakıt istasyonundaki atık yağ toplamaya verin.', TEH, [
    'Motor yağı|atık motor yağı', 'Şanzıman yağı', 'Fren hidroliği', 'Antifriz', 'Gres yağı', 'Zincir yağı', 'Makine yağı', 'Yağ filtresi',
  ]],
  ['tekstil', 'Tekstil. Kullanılabilir durumdaysa bağışlayın; değilse tekstil kumbarasına verin. Geri dönüşüm kutularına atmayın.', TEKS, [
    'Eski kıyafet|giysi, elbise, kıyafet', 'Tişört', 'Gömlek', 'Kot pantolon|kot, jean', 'Kazak', 'Mont|ceket, kaban', 'Etek', 'Eşofman', 'Ayakkabı', 'Spor ayakkabı',
    'Terlik', 'Çizme|bot', 'Çanta', 'Sırt çantası', 'Cüzdan (kumaş/deri)', 'Kemer', 'Şapka|bere', 'Atkı|şal', 'Kumaş eldiven', 'Nevresim', 'Çarşaf', 'Yastık kılıfı',
    'Havlu', 'Battaniye', 'Pike', 'Yorgan', 'Perde', 'Masa örtüsü', 'Kumaş parçası|kırpıntı kumaş', 'İplik|yün yumağı', 'Peluş oyuncak|pelüş, oyuncak ayı',
    'Kumaş çanta|bez çanta', 'Önlük|laboratuvar önlüğü (temiz)', 'Kravat', 'Mayo', 'Pijama', 'Yelek', 'Kumaş maske', 'Sırt çantası (spor)',
  ]],
  ['genel', 'Kirli ya da hijyen nedeniyle tekrar kullanılamayan tekstil; genel atığa atın.', GENEL, [
    'İç çamaşırı (eski)|külot, iç çamaşır', 'Çorap (delik)|çorap', 'Kirli bez|toz bezi, temizlik bezi', 'Mikrofiber bez (eski)', 'Paspas bezi', 'Yağlı tekstil|yağlı bez',
    'Kullanılmış bandaj', 'Yırtık külotlu çorap',
  ]],
  ['ozel', 'Tehlikeli ev kimyasalı. Kutusuyla, kapağı kapalı olarak belediyenin tehlikeli atık toplama noktasına ya da atık getirme merkezine götürün; lavaboya dökmeyin.', TEH, [
    'Boya kutusu (içi dolu)|boya, duvar boyası', 'Tiner', 'Vernik', 'Yapıştırıcı (sıvı)|tutkal, japon yapıştırıcı', 'Böcek ilacı|haşere ilacı', 'Tarım ilacı|pestisit',
    'Fare zehiri', 'Aseton', 'Oje', 'Oje çıkarıcı', 'Saç boyası (artan)', 'Lavabo açıcı (içi dolu)', 'Çamaşır suyu (içi dolu)', 'Tuz ruhu', 'Kezzap', 'Pas sökücü',
    'Silikon tüpü|silikon', 'Köpük poliüretan tüpü', 'Sprey boya', 'Böcek ilacı spreyi', 'Gaz kartuşu|kamp gazı', 'Çakmak gazı', 'Termometre (cıvalı)|cıvalı termometre',
    'Cıvalı tansiyon aleti', 'Fotoğraf banyo kimyasalı', 'Havuz kimyasalı|klor tableti', 'Gübre (kimyasal)', 'Mazot/benzin kabı', 'Tüp|LPG tüpü',
    'Yangın söndürücü|yangın tüpü', 'Havai fişek', 'Kontak temizleyici', 'Ayakkabı boyası (dolu)', 'Mobilya cilası (dolu)', 'Lake/ahşap koruyucu',
  ]],
  ['ozel', 'Laboratuvar atığı. KTÜ laboratuvarının atık prosedürüne göre etiketli kaplarda toplanır; kampüsteki geri dönüşüm ve genel kutulara atmayın. Sorumlu araştırmacıya/laboratuvar teknisyenine danışın.', 'Atık Yönetimi Yönetmeliği; Tıbbi Atıkların Kontrolü Yönetmeliği; üniversite laboratuvar güvenliği prosedürleri', [
    'Kimyasal şişesi|reaktif şişesi', 'Kimyasal artığı|çözelti', 'Kırık laboratuvar camı|beher, erlen', 'Pipet ucu|mikropipet ucu', 'Cam pipet', 'Petri kabı|petri',
    'Kültür tüpü', 'Santrifüj tüpü|eppendorf', 'Numune kabı|numune tüpü', 'Lam lamel', 'Kontamine eldiven', 'Formaldehit/formol|formol', 'Etidyum bromür jeli',
    'Agar besiyeri', 'Biyolojik numune', 'Diseksiyon artığı', 'Lab kâğıt havlu (kimyasallı)', 'Kromatografi kâğıdı', 'Kuvet|küvet', 'Damlalık',
  ]],
  ['organik', 'Organik (yiyecek ve bitki) atık. Kampüste kompost ya da organik atık kutusu varsa oraya; yoksa genel atığa. Geri dönüşüm kutularına atmayın, diğer atıkları kirletir.', SA, [
    'Meyve kabuğu|portakal kabuğu, muz kabuğu, elma kabuğu', 'Sebze artığı|sebze kabuğu', 'Çay posası|demlik çayı', 'Kahve telvesi|kahve posası', 'Yumurta kabuğu',
    'Ekmek artığı|bayat ekmek', 'Yemek artığı|tabak artığı', 'Kemik|tavuk kemiği', 'Meyve çekirdeği|zeytin çekirdeği, kayısı çekirdeği', 'Kabuklu yemiş kabuğu|fındık kabuğu, ceviz kabuğu, çekirdek kabuğu',
    'Kuru yaprak|yaprak', 'Kesme çiçek|solmuş çiçek', 'Saksı bitkisi (ölü)', 'Çim artığı', 'Karpuz kabuğu', 'Kavun kabuğu', 'Soğan kabuğu', 'Patates kabuğu',
    'Mısır koçanı', 'Peynir kabuğu', 'Pilav artığı', 'Makarna artığı', 'Salata artığı', 'Simit artığı', 'Kek kırıntısı', 'Balık kılçığı|kılçık', 'Tavuk derisi',
    'Bozulmuş meyve', 'Küflenmiş ekmek', 'Süt ürünü (bozulmuş)', 'Yoğurt artığı', 'Limon kabuğu', 'Nar kabuğu', 'Mandalina kabuğu', 'Çilek sapı',
    'Ayçekirdeği kabuğu|çitlenmiş çekirdek', 'Fıstık kabuğu', 'Kestane kabuğu', 'Kiraz çekirdeği', 'Hurma çekirdeği', 'Kurumuş çay yaprağı', 'Talaş (boyasız)',
    'Odun külü (soğumuş)|kül', 'Saç|kesilmiş saç', 'Tırnak', 'Evcil hayvan tüyü', 'Hayvan dışkısı (poşetli)|köpek dışkısı', 'Kedi kumu (kullanılmış)',
  ]],
  ['genel', 'Geri dönüştürülemeyen karışık atık; genel atık kutusuna atın.', GENEL, [
    'Süprüntü|toz, süpürge tozu', 'Elektrikli süpürge toz torbası', 'Kırık kalem|tükenmez kalem, kurşun kalem', 'Keçeli kalem', 'Fosforlu kalem', 'Kurşun kalem ucu',
    'Silgi', 'Daksil|düzeltici kalem, sıvı paper', 'Düzeltme bandı', 'Bant|selobant, koli bandı', 'Yapıştırıcı stick (boş)|stick yapıştırıcı', 'Çakmak (boş)|çakmak',
    'Mum artığı', 'Kibrit kutusu sürtme yüzeyi', 'Deri parçası', 'Kauçuk|lastik parçası', 'Kozmetik fırçası|makyaj fırçası', 'Ruj', 'Rimel|maskara', 'Göz kalemi',
    'Fondöten şişesi (dolu)', 'Pudra kutusu (karışık malzeme)', 'Far paleti', 'Oje fırçası', 'Saç bandı (lastik)|toka lastiği', 'Saç tokası (plastik-metal karışık)',
    'Kozmetik numune', 'Diş fırçası başlığı', 'Plastik gözlük çerçevesi', 'Güneş gözlüğü', 'Kırık şemsiye|şemsiye', 'Kırık oyuncak (karışık malzeme)', 'Bilye', 'Plastilin|oyun hamuru',
    'Kil hamuru', 'Mum boya', 'Pastel boya', 'Suluboya paleti', 'Fırça (boya)', 'Kalemtıraş artığı|kalem açacağı talaşı', 'Toz bezi', 'Tel bulaşık teli',
    'Kedi oyuncağı', 'Plastik yaka kartı kılıfı|kart kılıfı', 'Yaka kartı ipi|boyun askısı', 'Rozet|iğneli rozet', 'Kozmetik pamuk kutusu', 'Prezervatif',
    'Kum|plaj kumu', 'Taş|çakıl', 'Toprak', 'Silikon conta', 'Kapı tamponu (lastik)', 'Mouse pad', 'Plastik masa örtüsü', 'Muşamba', 'Vinil afiş|branda afiş',
    'PVC kart', 'Kırtasiye etiketi', 'Paket bandı', 'Fermuarlı kalem kutusu (kumaş-plastik)', 'Kullanılmış toz maskesi', 'Kepek|kuş yemi artığı', 'Islak kedi maması artığı',
    'Diş protezi', 'Plastik diş teli kabı', 'Kirpik', 'Tırnak törpüsü (karton)', 'Ağda bandı', 'Tıraş fırçası', 'Saç kesme pelerini (tek kullanımlık)',
  ]],
  ['ozel', 'Büyük hacimli atık (mobilya, eşya). Belediyenin ücretsiz büyük eşya toplama hizmetini çağırın ya da atık getirme merkezine götürün; kullanılabilir durumdaysa bağışlayın.', SA, [
    'Mobilya|eski mobilya', 'Sandalye (ahşap)', 'Masa', 'Kanepe|koltuk', 'Yatak|şilte', 'Halı', 'Kilim', 'Dolap (ahşap)', 'Kitaplık', 'Komodin', 'Baza',
    'Ofis sandalyesi', 'Çocuk arabası|bebek arabası', 'Oto koltuğu (bebek)', 'Bavul|valiz', 'Araç lastiği|lastik, eski lastik', 'Ahşap palet|palet',
    'İnşaat molozu|moloz', 'Seramik lavabo', 'Klozet', 'Kapı', 'Pencere doğraması', 'Parke|laminat', 'Ahşap kasa', 'Büyük ayna (çerçeveli)',
  ]],
  ['ozel', 'Kitap, kırtasiye ve eşya hâlâ kullanılabilir durumdaysa atmak yerine bağışlayın ya da takas edin; kullanılamıyorsa malzemesine göre ayrıştırın.', SA, [
    'Kullanılabilir kitap|ikinci el kitap', 'Ders kitabı (güncel)', 'Kullanılabilir kırtasiye', 'Kullanılabilir oyuncak', 'Kullanılabilir mutfak eşyası', 'Kullanılabilir elektronik cihaz',
    'Kullanılabilir mobilya', 'Kullanılabilir kıyafet', 'Kullanılabilir gözlük', 'Kullanılabilir tekerlekli sandalye',
  ]],
]

// Düz liste; aynı ad iki kez geçerse ilk kayıt kalır
export function rehberKayitlari(gruplar = REHBER_GRUPLARI) {
  const gorulen = new Set()
  const kayitlar = []
  for (const [kutu, gerekce, kaynak, ogeler] of gruplar)
    for (const oge of ogeler) {
      const [ad, es_anlamlilar = ''] = oge.split('|')
      const anahtar = ad.toLocaleLowerCase('tr')
      if (gorulen.has(anahtar)) continue
      gorulen.add(anahtar)
      kayitlar.push({ ad, es_anlamlilar, kutu, gerekce, kaynak })
    }
  return kayitlar
}
