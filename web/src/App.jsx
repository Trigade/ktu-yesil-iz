import { donusumYolu, pinYollari } from './haritaSimgeleri.js'
import Simge from './Simge.jsx'
import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, Marker, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { KATMANLAR, KUTU_TURLERI, MERKEZ, TURLER, enYakin, kutuEmoji, yolTarifi, yurumeDk, yuruyusRotasi } from './lib.js'
import { api, girisVar, tokenAyarla } from './api.js'
import { konumAl } from './konum.js'
import Giris from './Giris.jsx'
import Bildirim from './Bildirim.jsx'
import Gorevli from './Gorevli.jsx'
import Roller from './Roller.jsx'
import Okut from './Okut.jsx'
import Puan from './Puan.jsx'
import Quiz from './Quiz.jsx'
import Etiketler from './Etiketler.jsx'
import Yonetim from './Yonetim.jsx'
import Rehber, { TurEtiketi } from './Rehber.jsx'
import Eko from './Eko.jsx'
import './App.css'

// QR çözücü (jsQR) yalnızca tarayıcı açılınca indirilsin
const Tarayici = lazy(() => import('./Tarayici.jsx'))

const SEKMELER = [
  ['harita', 'Harita'],
  ['rehber', 'Atık Rehberi'],
  ['eko', 'Eko Sayaç'],
  ['hesap', 'Hesabım'],
]

// Tercih (uydu/sokak) yalnızca bu cihazda hatırlanır; depolama kapalıysa varsayılan
const oku = (k, v) => {
  try {
    return localStorage.getItem(k) ?? v
  } catch {
    return v
  }
}
const yaz = (k, v) => {
  try {
    localStorage.setItem(k, v)
  } catch {
    /* önemsiz */
  }
}

// Kutudaki QR etiketi uygulamayı ?qr=<kod> ile açar; kodu al ve adres çubuğundan temizle
const QR_KOD = new URLSearchParams(location.search).get('qr')
if (QR_KOD) history.replaceState(null, '', location.pathname)

function Odak({ hedef }) {
  const map = useMap()
  useEffect(() => {
    if (hedef) map.flyTo(hedef, Math.max(map.getZoom(), 18))
  }, [hedef, map])
  return null
}

// Rota çizilince başlangıç ve kutu birlikte görünsün
function RotaOdak({ nokta }) {
  const map = useMap()
  useEffect(() => {
    // alttaki kutu kartı rotayı örtmesin
    if (nokta) map.flyToBounds(nokta, { paddingTopLeft: [40, 60], paddingBottomRight: [40, 300], maxZoom: 18 })
  }, [nokta, map])
  return null
}

// Damla biçimli pin; kutu türüne göre renkli geri dönüşüm simgesi
const ikonlar = new Map()
function pinIkonu(emoji, renk, secili) {
  const anahtar = `${emoji}${renk}${secili}`
  if (!ikonlar.has(anahtar))
    ikonlar.set(
      anahtar,
      L.divIcon({
        className: '',
        html: `<div class="pin${secili ? ' secili' : ''}" style="--renk:${renk}"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${pinYollari[emoji] ?? donusumYolu}"/></svg></span></div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 41],
      }),
    )
  return ikonlar.get(anahtar)
}

export default function App() {
  const [kutular, setKutular] = useState([])
  const [rehber, setRehber] = useState([])
  const [hata, setHata] = useState('')
  const [sekme, setSekme] = useState('harita')
  const [katman, setKatman] = useState(() => (oku('yesiliz_katman', 'sokak') === 'uydu' ? 'uydu' : 'sokak'))
  const [tema, setTema] = useState(() => document.documentElement.dataset.tema) // ilk değer index.html'de belirlenir
  const [filtre, setFiltre] = useState(null)
  const [secili, setSecili] = useState(null) // { kutu, m? }
  const [konum, setKonum] = useState(null)
  const [konumDurum, setKonumDurum] = useState('')
  const [rota, setRota] = useState(null) // { kutuId, nokta?, m?, dk?, bekle?, hata? }
  const [kullanici, setKullanici] = useState(null)
  // kayıtlı oturum varsa sunucudan doğrulanana kadar QR akışı beklesin (yoksa giriş ekranı yanıp söner)
  const [oturumHazir, setOturumHazir] = useState(!girisVar())
  const [pencere, setPencere] = useState(QR_KOD ? 'okut' : null) // giris | bildirim | gorevli | okut | tara | quiz | etiket | kutular | rehber | roller
  const [qrKod, setQrKod] = useState(QR_KOD) // etiket bağlantısıyla ya da uygulama içi tarayıcıyla gelir
  const qrBulundu = useCallback((kod) => (setQrKod(kod), setPencere('okut')), [])
  const [giristenSonra, setGiristenSonra] = useState(null)
  const [veriSurumu, setVeriSurumu] = useState(0)

  useEffect(() => {
    if (!girisVar()) return
    api('/api/ben')
      .then((r) => setKullanici(r.kullanici))
      .catch(() => {}) // süresi dolmuşsa api.js token'ı siler
      .finally(() => setOturumHazir(true))
  }, [])

  function cikis() {
    api('/api/cikis', { method: 'POST' })
      .catch(() => {})
      .finally(() => {
        tokenAyarla(null)
        setKullanici(null)
      })
  }

  function girisTamam(k, sonra) {
    setKullanici(k)
    setPencere(sonra)
  }

  function girisAc(sonra = null) {
    setGiristenSonra(sonra)
    setPencere('giris')
  }

  useEffect(() => {
    Promise.all([api('/api/kutular'), api('/api/rehber')])
      .then(([k, r]) => {
        setKutular(k)
        setRehber(r)
      })
      .catch(() => setHata('Veriler yüklenemedi. Sunucu çalışıyor mu?'))
  }, [veriSurumu])

  const gorunen = useMemo(
    () => (filtre ? kutular.filter((k) => k.turler.includes(filtre)) : kutular),
    [kutular, filtre],
  )
  // yalnızca kampüste kutusu olan türler süzgeçte görünür
  const filtreler = useMemo(() => KUTU_TURLERI.filter((t) => kutular.some((k) => k.turler.includes(t))), [kutular])

  function enYakiniBul(tur) {
    setKonumDurum('Konum alınıyor…')
    konumAl().then((coords) => {
      const k = { lat: coords.latitude, lon: coords.longitude }
      setKonum(k)
      const aday = tur ? kutular.filter((x) => x.turler.includes(tur)) : kutular
      const en = enYakin(aday, k)
      setSecili(en)
      if (!en) setKonumDurum('Bu türde kutu bulunamadı.')
      else if (coords.accuracy > 100) setKonumDurum(`Konum hassasiyeti düşük (±${Math.round(coords.accuracy)} m).`)
      else setKonumDurum('')
    }, (err) => setKonumDurum(err.message))
  }

  async function rotaGoster(kutu) {
    setRota({ kutuId: kutu.id, bekle: true })
    try {
      const bas = konum ?? (await konumAl().then((c) => ({ lat: c.latitude, lon: c.longitude })))
      setKonum(bas)
      setRota({ kutuId: kutu.id, ...(await yuruyusRotasi(bas, kutu.konum)) })
    } catch (err) {
      setRota({ kutuId: kutu.id, hata: err.message })
    }
  }

  function rehberdenBul(tur) {
    setSekme('harita')
    setFiltre(tur)
    enYakiniBul(tur)
  }

  function temaDegistir() {
    const yeni = tema === 'koyu' ? 'acik' : 'koyu'
    document.documentElement.dataset.tema = yeni
    document.querySelector('meta[name=theme-color]').content = yeni === 'koyu' ? '#0c1f28' : '#e4eeea' // telefonun durum çubuğu
    setTema(yeni)
    yaz('yesiliz_tema', yeni)
  }

  function katmanDegistir() {
    const yeni = katman === 'uydu' ? 'sokak' : 'uydu'
    setKatman(yeni)
    yaz('yesiliz_katman', yeni)
  }

  const k = secili?.kutu
  const r = rota && rota.kutuId === k?.id ? rota : null // başka kutu seçilince eski rota gizlenir
  // harita rotaya ve kullanıcının noktasına birlikte sığar; dizi her çizimde yenilenmesin, yoksa harita durmadan kayar
  const rotaNokta = r?.nokta
  const rotaSiniri = useMemo(() => rotaNokta && konum && [[konum.lat, konum.lon], ...rotaNokta], [rotaNokta, konum])

  return (
    <div className="app">
      <header>
        <img className="logo" src="/logo.png?v=4" width="34" height="34" alt="" />
        <div className="baslik">
          <h1>KTÜ Yeşil İz</h1>
        </div>
        <div className="hesap">
          <button className="tema" onClick={temaDegistir} aria-label={tema === 'koyu' ? 'Gündüz moduna geç' : 'Gece moduna geç'}>
            <Simge ad={tema === 'koyu' ? 'gunes' : 'ay'} />
          </button>
          {kullanici?.izinler?.length > 0 && <button onClick={() => setPencere('gorevli')}>Yönetim</button>}
          {kullanici ? <button onClick={cikis}>Çıkış</button> : <button onClick={() => girisAc()}>Giriş</button>}
        </div>
      </header>

      <main>
        <nav className="filtreler" aria-label="Atık türü filtresi">
          <button aria-pressed={!filtre} onClick={() => setFiltre(null)}>
            Tümü
          </button>
          {filtreler.map((t) => (
            <button
              key={t}
              aria-pressed={filtre === t}
              onClick={() => setFiltre(filtre === t ? null : t)}
              style={{ '--renk': TURLER[t].renk }}
            >
              <i className="nokta" /> {TURLER[t].ad}
            </button>
          ))}
        </nav>

        <div className="harita-alani">
          <MapContainer center={MERKEZ} zoom={16} className={`harita ${katman}`}>
            <TileLayer key={katman} {...KATMANLAR[katman]} maxZoom={19} />
            {gorunen.map((x) => (
              <Marker
                key={x.id}
                position={[x.konum.lat, x.konum.lon]}
                icon={pinIkonu(
                  filtre ? TURLER[filtre].emoji : kutuEmoji(x.turler),
                  filtre ? TURLER[filtre].renk : x.turler.length === 1 ? TURLER[x.turler[0]].renk : '#00775d',
                  x.id === k?.id,
                )}
                title={x.ad}
                alt={x.ad}
                eventHandlers={{ click: () => setSecili({ kutu: x }) }}
              />
            ))}
            {konum && (
              <CircleMarker
                center={[konum.lat, konum.lon]}
                radius={7}
                pathOptions={{ color: '#fff', weight: 3, fillColor: '#1a73e8', fillOpacity: 1 }}
              />
            )}
            {r?.nokta && <Polyline positions={r.nokta} pathOptions={{ color: '#1a73e8', weight: 6, opacity: 0.85, dashArray: '1 10', lineCap: 'round' }} />}
            <Odak hedef={k ? [k.konum.lat, k.konum.lon] : null} />
            <RotaOdak nokta={rotaSiniri} />
          </MapContainer>

          <button className="harita-dugme" onClick={katmanDegistir} aria-label="Harita görünümünü değiştir">
            <Simge ad="katman" /> {katman === 'uydu' ? 'Sokak' : 'Uydu'}
          </button>

          {(hata || konumDurum) && <p className="durum">{hata || konumDurum}</p>}

          {k ? (
            <section className="kart">
              <button className="kapat" onClick={() => setSecili(null)} aria-label="Kapat">
                ×
              </button>
              <strong>
                {k.ad}
              </strong>
              {k.tarif && <p>{k.tarif}</p>}
              <div className="satir">
                {k.turler.map((t) => (
                  <TurEtiketi key={t} tur={t} />
                ))}
              </div>
              {r?.nokta ? (
                <p className="kaynak">
                  Yürüyerek {Math.round(r.m)} m · ~{r.dk} dk
                </p>
              ) : (
                secili.m != null && (
                  <p className="kaynak">
                    Kuş uçuşu ~{Math.round(secili.m)} m · yürüyerek ~{yurumeDk(secili.m)} dk
                  </p>
                )
              )}
              {r?.hata && <p className="hata">{r.hata}</p>}
              {!r?.nokta && (
                <>
                  <button className="birincil" onClick={() => rotaGoster(k)} disabled={r?.bekle}>
                    <Simge ad="yon" /> {r?.bekle ? 'Rota hesaplanıyor…' : 'Yürüyüş rotasını göster'}
                  </button>
                  <p className="kaynak">Rota için konumun OpenStreetMap yönlendirme servisine gönderilir, bizde kaydedilmez.</p>
                </>
              )}
              <div className="kart-islemler">
                <a className="ikincil tam" href={yolTarifi(k.konum)} target="_blank" rel="noopener noreferrer">
                  Google Haritalar'da aç
                </a>
                <button
                  className="ikincil tam"
                  onClick={() => (kullanici ? setPencere('bildirim') : girisAc('bildirim'))}
                >
                  Sorun / istek bildir
                </button>
              </div>
            </section>
          ) : (
            <div className="yuzen">
              <button className="birincil" onClick={() => setPencere('tara')}>
                <Simge ad="qr" /> QR okut
              </button>
              <button className="birincil" onClick={() => enYakiniBul(filtre)}>
                <Simge ad="yon" /> En yakın {filtre ? TURLER[filtre].ad.toLocaleLowerCase('tr') + ' ' : ''}kutuyu bul
              </button>
            </div>
          )}
        </div>

        {sekme === 'rehber' && <Rehber rehber={rehber} kutular={kutular} bul={rehberdenBul} kullanici={kullanici} girisAc={() => girisAc()} />}
        {sekme === 'eko' && <Eko kullanici={kullanici} />}
        {sekme === 'hesap' && (
          <Puan
            sayfa
            kullanici={kullanici}
            kullaniciGuncelle={setKullanici}
            girisAc={() => girisAc()}
            quizAc={() => setPencere('quiz')}
          />
        )}
      </main>

      <nav className="alt-sekmeler" aria-label="Bölümler">
        {SEKMELER.map(([s, ad]) => (
          <button key={s} aria-current={sekme === s ? 'page' : undefined} onClick={() => setSekme(s)}>
            <Simge ad={s} />
            {s === 'hesap' && !kullanici ? 'Yarışma' : ad}
          </button>
        ))}
      </nav>

      {pencere === 'giris' && <Giris kapat={() => setPencere(null)} tamam={(k) => girisTamam(k, giristenSonra)} />}
      {pencere === 'bildirim' && k && <Bildirim kutu={k} kapat={() => setPencere(null)} />}
      {pencere === 'gorevli' && (
        <Gorevli
          izinler={kullanici?.izinler || []}
          kapat={() => setPencere(null)}
          goster={(kutu) => {
            setPencere(null)
            setSekme('harita')
            setFiltre(null)
            setSecili({ kutu })
          }}
          etiketAc={() => setPencere('etiket')}
          yonetimAc={(t) => setPencere(t)}
        />
      )}
      {pencere === 'okut' &&
        oturumHazir &&
        // oturum yoksa (veya açılışta süresi dolmuş çıktıysa) önce giriş
        (kullanici ? (
          <Okut kod={qrKod} kapat={() => setPencere(null)} />
        ) : (
          <Giris kapat={() => setPencere(null)} tamam={(k) => girisTamam(k, 'okut')} />
        ))}
      {pencere === 'tara' && (
        <Suspense fallback={null}>
          <Tarayici kapat={() => setPencere(null)} bulundu={qrBulundu} />
        </Suspense>
      )}
      {pencere === 'quiz' && <Quiz kapat={() => setPencere(null)} />}
      {pencere === 'etiket' && <Etiketler kapat={() => setPencere('gorevli')} />}
      {pencere === 'roller' && <Roller kapat={() => setPencere('gorevli')} />}
      {(pencere === 'kutular' || pencere === 'rehber') && (
        <Yonetim
          tur={pencere}
          kapat={() => {
            setPencere('gorevli')
            // haritadaki ve aramadaki veriler güncellensin
            setVeriSurumu((n) => n + 1)
          }}
        />
      )}
    </div>
  )
}
