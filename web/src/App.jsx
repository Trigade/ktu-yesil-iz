import { useEffect, useMemo, useState } from 'react'
import { MapContainer, TileLayer, CircleMarker, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { TURLER, araRehber, enYakin, yolTarifi, yurumeDk } from './lib.js'
import { api, girisVar, tokenAyarla } from './api.js'
import { konumAl } from './konum.js'
import Giris from './Giris.jsx'
import Bildirim from './Bildirim.jsx'
import Gorevli from './Gorevli.jsx'
import Okut from './Okut.jsx'
import Puan from './Puan.jsx'
import Quiz from './Quiz.jsx'
import Etiketler from './Etiketler.jsx'
import Yonetim from './Yonetim.jsx'
import './App.css'

const MERKEZ = [40.9952, 39.7712] // Kanuni Kampüsü ortası
const KUTU_TURLERI = Object.keys(TURLER).filter((t) => t !== 'genel' && t !== 'ozel')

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

function TurEtiketi({ tur }) {
  return (
    <span className="etiket" style={{ background: TURLER[tur].renk }}>
      {TURLER[tur].ad}
    </span>
  )
}

export default function App() {
  const [kutular, setKutular] = useState([])
  const [rehber, setRehber] = useState([])
  const [hata, setHata] = useState('')
  const [filtre, setFiltre] = useState(null)
  const [sorgu, setSorgu] = useState('')
  const [secili, setSecili] = useState(null) // { kutu, m? }
  const [konum, setKonum] = useState(null)
  const [konumDurum, setKonumDurum] = useState('')
  const [kullanici, setKullanici] = useState(null)
  // kayıtlı oturum varsa sunucudan doğrulanana kadar QR akışı beklesin (yoksa giriş ekranı yanıp söner)
  const [oturumHazir, setOturumHazir] = useState(!girisVar())
  const [pencere, setPencere] = useState(QR_KOD ? 'okut' : null) // giris | bildirim | gorevli | okut | puan | quiz | etiket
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
  const sonuclar = useMemo(() => araRehber(rehber, sorgu), [rehber, sorgu])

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

  function rehberdenBul(tur) {
    setSorgu('')
    setFiltre(tur)
    enYakiniBul(tur)
  }

  const k = secili?.kutu

  return (
    <div className="app">
      <header>
        <h1>
          <img src="/logo.png" alt="" className="logo" />
          KTÜ Yeşil İz
        </h1>
        <input
          type="search"
          value={sorgu}
          onChange={(e) => setSorgu(e.target.value)}
          placeholder="Bunu nereye atmalıyım? (ör. pil, fatura)"
          aria-label="Atık ara"
        />
        <div className="hesap">
          {kullanici?.gorevli && <button onClick={() => setPencere('gorevli')}>Görevli</button>}
          <button onClick={() => setPencere('puan')}>{kullanici ? 'Hesabım' : 'Puanlar'}</button>
          {kullanici ? (
            <button onClick={cikis}>Çıkış</button>
          ) : (
            <button onClick={() => girisAc()}>Giriş</button>
          )}
        </div>
      </header>

      <nav className="filtreler" aria-label="Atık türü filtresi">
        <button aria-pressed={!filtre} onClick={() => setFiltre(null)}>
          Tümü
        </button>
        {KUTU_TURLERI.map((t) => (
          <button
            key={t}
            aria-pressed={filtre === t}
            onClick={() => setFiltre(filtre === t ? null : t)}
            style={{ '--renk': TURLER[t].renk }}
          >
            {TURLER[t].ad}
          </button>
        ))}
      </nav>

      {kutular.some((x) => x.test) && (
        <p className="test-notu" role="note">
          Kutu konumları test amaçlı eklenmiştir, gerçek konum bilgisi taşımamaktadır.
        </p>
      )}

      <main>
        <MapContainer center={MERKEZ} zoom={16} className="harita">
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            maxZoom={19}
          />
          {gorunen.map((x) => (
            <CircleMarker
              key={x.id}
              center={[x.konum.lat, x.konum.lon]}
              radius={x.id === k?.id ? 13 : 9}
              pathOptions={{
                color: '#fff',
                weight: 2,
                fillColor: filtre ? TURLER[filtre].renk : '#2e7d32',
                fillOpacity: 0.95,
              }}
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
          <Odak hedef={k ? [k.konum.lat, k.konum.lon] : null} />
        </MapContainer>

        {sorgu.trim() && (
          <section className="sonuclar" aria-live="polite">
            {sonuclar.length === 0 && (
              <p className="bos">Rehberde bulunamadı. Bu atık henüz eklenmemiş olabilir.</p>
            )}
            {sonuclar.map((r) => (
              <article key={r.id}>
                <div className="satir">
                  <strong>{r.ad}</strong>
                  <TurEtiketi tur={r.kutu} />
                </div>
                {r.gerekce && <p>{r.gerekce}</p>}
                {r.kaynak && <p className="kaynak">Kaynak: {r.kaynak}</p>}
                {!r.dogrulandi && <p className="uyari">Bu bilgi henüz biyoloji ekibince doğrulanmadı.</p>}
                {r.kutu === 'genel' ? (
                  <p className="kaynak">Genel çöp kutusuna atın.</p>
                ) : r.kutu === 'ozel' ? (
                  <p className="kaynak">Kampüs kutularına atmayın; yukarıda yazan teslim noktasına götürün.</p>
                ) : (
                  <button className="birincil" onClick={() => rehberdenBul(r.kutu)}>
                    En yakın {TURLER[r.kutu].ad.toLocaleLowerCase('tr')} kutusunu bul
                  </button>
                )}
              </article>
            ))}
          </section>
        )}

        {(hata || konumDurum) && <p className="durum">{hata || konumDurum}</p>}

        {k ? (
          <section className="kart">
            <button className="kapat" onClick={() => setSecili(null)} aria-label="Kapat">
              ×
            </button>
            <strong>{k.ad}</strong>
            {k.tarif && <p>{k.tarif}</p>}
            <div className="satir">
              {k.turler.map((t) => (
                <TurEtiketi key={t} tur={t} />
              ))}
            </div>
            {secili.m != null && (
              <p className="kaynak">
                Kuş uçuşu ~{Math.round(secili.m)} m · yürüyerek ~{yurumeDk(secili.m)} dk
              </p>
            )}
            <a className="birincil" href={yolTarifi(k.konum)} target="_blank" rel="noopener noreferrer">
              Yol tarifi (Google Haritalar)
            </a>
            <button
              className="ikincil tam"
              onClick={() => (kullanici ? setPencere('bildirim') : girisAc('bildirim'))}
            >
              Sorun / istek bildir
            </button>
          </section>
        ) : (
          <button className="birincil yuzen" onClick={() => enYakiniBul(filtre)}>
            En yakın {filtre ? TURLER[filtre].ad.toLocaleLowerCase('tr') + ' ' : ''}kutuyu bul
          </button>
        )}
      </main>

      {pencere === 'giris' && <Giris kapat={() => setPencere(null)} tamam={(k) => girisTamam(k, giristenSonra)} />}
      {pencere === 'bildirim' && k && <Bildirim kutu={k} kapat={() => setPencere(null)} />}
      {pencere === 'gorevli' && (
        <Gorevli
          kapat={() => setPencere(null)}
          goster={(kutu) => {
            setPencere(null)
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
          <Okut kod={QR_KOD} kapat={() => setPencere(null)} />
        ) : (
          <Giris kapat={() => setPencere(null)} tamam={(k) => girisTamam(k, 'okut')} />
        ))}
      {pencere === 'puan' && (
        <Puan
          kullanici={kullanici}
          kullaniciGuncelle={setKullanici}
          kapat={() => setPencere(null)}
          girisAc={() => girisAc('puan')}
          quizAc={() => setPencere('quiz')}
        />
      )}
      {pencere === 'quiz' && <Quiz kapat={() => setPencere('puan')} />}
      {pencere === 'etiket' && <Etiketler kapat={() => setPencere('gorevli')} />}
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
