// GEÇİCİ test kutuları: KTÜ Sıfır Atık Koordinatörlüğü'nün "Sıfır Atık Ekipman Planı" krokisinden yaklaşık konumlar
// (kroki, OpenStreetMap üzerine stadyum referansıyla oturtuldu; sapma birkaç on metre olabilir). Gerçek konum bilgisi taşımaz.
// Kutular tablosu ilk kez boşken bir kez yüklenir (db.js → testKutulariYukle); görevli panelinden tek tuşla kaldırılır.
// 51 üçlü sistemden 46'sı ayrıştırılabildi; 4 tekstil kumbarası (G) sonradan eklendi (db.js → tekstil adımı).

export const TEST_NOTU = 'TEST VERİSİ: Kutu konumları test amaçlı eklenmiştir, gerçek konum bilgisi taşımamaktadır.'

const TIPLER = {
  D: { ad: 'Üçlü sistem', turler: 'plastik,metal,kagit', tarif: 'Dış mekân üçlü sistem: plastik+metal, kâğıt ve genel atık bölmeleri.' },
  K: { ad: 'Geri dönüşüm konteyneri', turler: 'plastik,kagit,cam,metal', tarif: 'Geri dönüşüm konteyneri.' },
  P: { ad: 'PET şişe kumbarası', turler: 'plastik', tarif: 'Yalnızca PET şişe.' },
  M: { ad: 'Mobil atık getirme merkezi', turler: 'plastik,kagit,cam,metal,pil,e_atik', tarif: 'Mobil atık getirme merkezi: pil ve elektronik atık dahil.' },
  G: { ad: 'Tekstil kumbarası', turler: 'tekstil', tarif: 'Atık giysi ve tekstil kumbarası.' },
  DM: { ad: 'Depozito makinesi', turler: 'plastik,metal', tarif: 'Depozito makinesi: PET şişe ve metal içecek kutusu.' },
}

// [tip, enlem, boylam]
const NOKTALAR = [["D",40.999035,39.769078],["D",40.999048,39.769639],["D",40.998802,39.768738],["D",40.998466,39.769384],["D",40.998349,39.768533],["D",40.998025,39.765592],["D",40.997974,39.767581],["D",40.997883,39.772529],["D",40.997624,39.76685],["D",40.997559,39.76855],["D",40.997533,39.770149],["D",40.997469,39.771713],["D",40.997145,39.772206],["D",40.997119,39.77003],["D",40.99699,39.769299],["D",40.996756,39.768397],["D",40.996575,39.771815],["D",40.996381,39.769639],["D",40.996303,39.773107],["D",40.996277,39.772495],["D",40.9962,39.770404],["D",40.995954,39.770795],["D",40.995915,39.771424],["D",40.995902,39.773618],["D",40.995772,39.7719],["D",40.99563,39.770421],["D",40.995604,39.773363],["D",40.995565,39.772869],["D",40.995345,39.769945],["D",40.995319,39.77088],["D",40.995319,39.774179],["D",40.994944,39.772631],["D",40.994853,39.774213],["D",40.994763,39.774825],["D",40.994426,39.774774],["D",40.993986,39.775437],["D",40.993584,39.775794],["D",40.993468,39.775403],["D",40.993041,39.776185],["D",40.992782,39.773958],["D",40.992458,39.775658],["D",40.992277,39.774689],["D",40.992121,39.775488],["D",40.992005,39.776304],["D",40.990568,39.774859],["D",40.998763,39.767683],["K",40.999152,39.768363],["K",40.998932,39.767972],["K",40.998478,39.765677],["K",40.998168,39.767802],["K",40.997857,39.772206],["K",40.997715,39.769469],["K",40.997339,39.772614],["K",40.996394,39.766221],["K",40.996187,39.768874],["K",40.996174,39.767071],["K",40.995656,39.767581],["K",40.995539,39.765439],["K",40.995526,39.766561],["K",40.995164,39.775386],["K",40.995047,39.76838],["K",40.994996,39.773261],["K",40.994801,39.765898],["K",40.994607,39.770285],["K",40.994452,39.772563],["K",40.994232,39.773073],["K",40.992782,39.771526],["K",40.992523,39.774604],["K",40.992367,39.776066],["K",40.992277,39.77088],["K",40.992147,39.767241],["K",40.991811,39.767309],["K",40.991487,39.775658],["K",40.990399,39.771798],["P",40.998893,39.767377],["P",40.997676,39.7719],["P",40.996549,39.767972],["P",40.996174,39.770081],["P",40.994711,39.773158],["P",40.994219,39.775301],["P",40.993623,39.774876],["P",40.992846,39.776406],["P",40.992717,39.77491],["P",40.991319,39.775369],["M",40.996161,39.767836],["M",40.992665,39.776049],["DM",40.99506,39.774026],["G",40.996446,39.765915],["G",40.996161,39.767445],["G",40.995345,39.767581],["G",40.994788,39.766272]]

export function testKutulari(tipler = Object.keys(TIPLER)) {
  const sayac = {}
  return NOKTALAR.filter(([tip]) => tipler.includes(tip)).map(([tip, lat, lon]) => {
    const t = TIPLER[tip]
    sayac[tip] = (sayac[tip] || 0) + 1
    return { ad: `Test · ${t.ad} ${sayac[tip]}`, lat, lon, turler: t.turler, tarif: `${t.tarif} ${TEST_NOTU}` }
  })
}
