// Fotoğraftan atık tanımanın ücretsiz yolu: MobileNet telefonda çalışır, fotoğraf hiçbir yere gönderilmez.
// Model atık değil 1000 genel nesne tanır; burada nesneler rehber kayıtlarına bağlanır, açıklama ve kutu rehberden gelir.
// shortcut: pil, içecek kutusu, ıslak mendil gibi atıklar modelde yok; yetmezse atık fotoğraflarıyla model eğitilmeli

// rehberdeki ad → modelin sınıf adı (ImageNet'teki ilk ad, tam eşleşme)
export const ESLEME = {
  'Su şişesi': ['water bottle', 'pop bottle'], // 'water jug' yok: yağ sürahisini de su sanıyor
  'Şampuan şişesi': ['lotion', 'soap dispenser'],
  'Güneş kremi tüpü': ['sunscreen'],
  'Market poşeti': ['plastic bag'],
  'Plastik kova': ['bucket'],
  'Cam içecek şişesi': ['beer bottle', 'wine bottle', 'red wine', 'whiskey jug'],
  'Parfüm şişesi (pompası çıkarılmış)': ['perfume'],
  'Saç spreyi (boş)': ['hair spray'],
  'Kavanoz metal kapağı': ['bottlecap'],
  Koli: ['carton'],
  Zarf: ['envelope'],
  'Defter (spirali çıkarılmış)': ['binder'],
  'Kitap (ciltsiz)': ['book jacket'],
  Dergi: ['comic book', 'menu'],
  Gazete: ['crossword puzzle'],
  'Kâğıt bardak': ['cup', 'espresso', 'coffee mug', 'eggnog'],
  'Kullanılmış kâğıt havlu': ['paper towel'],
  'Kullanılmış peçete': ['toilet tissue'],
  'Kullanılmış kâğıt mendil': ['handkerchief'],
  'Bebek bezi': ['diaper'],
  'Yağlı pizza kutusu': ['pizza'],
  'Cips paketi': ['packet'],
  'Kırık su bardağı': ['goblet', 'beer glass'],
  'Cam vazo': ['vase'],
  'Kırık toprak saksı': ['pot'],
  'Kırık kalem': ['ballpoint', 'fountain pen'],
  Silgi: ['rubber eraser'],
  'Kullanılmış yüz maskesi': ['mask'],
  'Kullanılmış yara bandı': ['band aid'],
  'Çakmak (boş)': ['lighter'],
  'Mum artığı': ['candle'],
  'Güneş gözlüğü': ['sunglass', 'sunglasses'],
  'Kırık şemsiye': ['umbrella'],
  'Yemek artığı': [
    'plate', 'banana', 'orange', 'lemon', 'granny smith', 'strawberry', 'fig', 'pineapple', 'pomegranate', 'jackfruit', 'custard apple',
    'corn', 'ear', 'cucumber', 'zucchini', 'bell pepper', 'broccoli', 'cauliflower', 'head cabbage', 'artichoke', 'mushroom', 'acorn squash',
    'butternut squash', 'spaghetti squash', 'french loaf', 'bagel', 'pretzel', 'dough', 'cheeseburger', 'hotdog', 'burrito', 'mashed potato',
    'meat loaf', 'carbonara', 'guacamole', 'potpie',
  ],
  'Cep telefonu': ['cellular telephone', 'ipod', 'hand-held computer'],
  'Dizüstü bilgisayar': ['laptop', 'notebook'],
  'Bilgisayar monitörü (küçük)': ['monitor', 'screen', 'desktop computer'],
  Klavye: ['computer keyboard', 'space bar', 'typewriter keyboard'],
  Fare: ['mouse'],
  'Kumanda (pili çıkarılmış)': ['remote control'],
  Modem: ['modem'],
  Hoparlör: ['loudspeaker'],
  Mikrofon: ['microphone'],
  Radyo: ['radio', 'cassette player', 'tape player', 'cd player'],
  'Harici disk': ['hard disc'],
  'Oyun kolu': ['joystick'],
  'Akıllı saat': ['digital watch'],
  'Fotoğraf makinesi': ['reflex camera', 'polaroid camera'],
  'Saç kurutma makinesi': ['hand blower'],
  Ütü: ['iron'],
  'Tost makinesi': ['toaster', 'waffle iron'],
  'Kahve makinesi': ['espresso maker'],
  Vantilatör: ['electric fan'],
  'Masa lambası': ['table lamp', 'lampshade'],
  'Mikrodalga fırın (küçük)': ['microwave'],
  Televizyon: ['television'],
  'Elektrikli süpürge': ['vacuum'],
  Tişört: ['jersey'],
  Kazak: ['sweatshirt'],
  Hırka: ['cardigan'],
  'Kot pantolon': ['jean'],
  Etek: ['miniskirt', 'overskirt', 'hoopskirt'],
  'Eski kıyafet': ['suit', 'poncho', 'sarong', 'abaya', 'kimono', 'sock', 'mitten'],
  Mont: ['trench coat', 'fur coat'],
  Pijama: ['pajama'],
  Önlük: ['apron', 'lab coat'],
  Kravat: ['windsor tie', 'bow tie', 'bolo tie'],
  Mayo: ['swimming trunks', 'bikini', 'maillot'],
  Şapka: ['cowboy hat', 'sombrero', 'bonnet'],
  Havlu: ['bath towel'],
  'Sırt çantası': ['backpack'],
  Çanta: ['purse', 'mailbag'],
  'Spor ayakkabı': ['running shoe'],
  Ayakkabı: ['loafer', 'clog'],
  Terlik: ['sandal'],
  Bot: ['cowboy boot'],
  'Ağrı kesici tablet': ['pill bottle'],
  Şırınga: ['syringe'],
  'Kullanılmış petri kabı': ['petri dish'],
  'Kırık beher': ['beaker'],
}

const AD = new Map(Object.entries(ESLEME).flatMap(([ad, siniflar]) => siniflar.map((s) => [s, ad])))

// Model tahminleri → rehber kaydı. Aynı kutuya giden tahminler toplanır (su şişesi + kola şişesi = plastik); zayıfsa null
export function atikBul(tahminler, rehber, esik = 0.25) {
  const kutular = new Map()
  for (const t of tahminler) {
    const ad = AD.get(t.className.split(', ')[0].toLowerCase())
    const kayit = ad && rehber.find((r) => r.ad === ad)
    if (!kayit) continue
    const k = kutular.get(kayit.kutu) ?? { kayit, toplam: 0 } // tahminler olasılığa göre sıralı: ilk gelen en güçlüsü
    k.toplam += t.probability
    kutular.set(kayit.kutu, k)
  }
  const en = [...kutular.values()].sort((a, b) => b.toplam - a.toplam)[0]
  return en && en.toplam >= esik ? en.kayit : null
}

let model
function modelYukle() {
  model ??= Promise.all([import('@tensorflow-models/mobilenet'), import('@tensorflow/tfjs-backend-webgl')])
    .then(([m]) => m.load({ version: 2, alpha: 1, modelUrl: '/mobilenet/model.json', inputRange: [0, 1] }))
    .catch((err) => {
      model = null // sonraki denemede yeniden indirilsin
      throw err
    })
  return model
}

// Fotoğrafın ortasındaki kareyi sınıflandırır
export async function siniflandir(dosya) {
  const [m, resim] = await Promise.all([modelYukle(), createImageBitmap(dosya)])
  const kenar = Math.min(resim.width, resim.height)
  const tuval = document.createElement('canvas')
  tuval.width = tuval.height = 224
  tuval.getContext('2d').drawImage(resim, (resim.width - kenar) / 2, (resim.height - kenar) / 2, kenar, kenar, 0, 0, 224, 224)
  return m.classify(tuval, 10)
}
