import { useEffect, useMemo, useState } from 'react'
import PocketBase from 'pocketbase'
import { MapContainer, TileLayer, CircleMarker, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { TURLER, araRehber, enYakin, yolTarifi, yurumeDk } from './lib.js'
import './App.css'

// Aynı origin: geliştirmede Vite proxy'si, yayında PocketBase'in kendisi
const pb = new PocketBase('/')
const MERKEZ = [40.9955, 39.7745]
const KUTU_TURLERI = Object.keys(TURLER).filter((t) => t !== 'genel')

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

  useEffect(() => {
    Promise.all([
      pb.collection('kutular').getFullList(),
      pb.collection('rehber').getFullList({ sort: 'ad' }),
    ])
      .then(([k, r]) => {
        setKutular(k)
        setRehber(r)
      })
      .catch(() => setHata('Veriler yüklenemedi. Sunucu çalışıyor mu?'))
  }, [])

  const gorunen = useMemo(
    () => (filtre ? kutular.filter((k) => k.turler.includes(filtre)) : kutular),
    [kutular, filtre],
  )
  const sonuclar = useMemo(() => araRehber(rehber, sorgu), [rehber, sorgu])

  function enYakiniBul(tur) {
    if (!navigator.geolocation) return setKonumDurum('Tarayıcınız konum özelliğini desteklemiyor.')
    setKonumDurum('Konum alınıyor…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const k = { lat: coords.latitude, lon: coords.longitude }
        setKonum(k)
        const aday = tur ? kutular.filter((x) => x.turler.includes(tur)) : kutular
        const en = enYakin(aday, k)
        setSecili(en)
        if (!en) setKonumDurum('Bu türde kutu bulunamadı.')
        else if (coords.accuracy > 100) setKonumDurum(`Konum hassasiyeti düşük (±${Math.round(coords.accuracy)} m).`)
        else setKonumDurum('')
      },
      () => setKonumDurum('Konum izni verilmedi veya konum alınamadı.'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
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
        <h1>KTÜ Yeşil İz</h1>
        <input
          type="search"
          value={sorgu}
          onChange={(e) => setSorgu(e.target.value)}
          placeholder="Bunu nereye atmalıyım? (ör. pil, fatura)"
          aria-label="Atık ara"
        />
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
            {k.foto && <img src={pb.files.getURL(k, k.foto)} alt={k.ad} />}
            <a className="birincil" href={yolTarifi(k.konum)} target="_blank" rel="noopener noreferrer">
              Yol tarifi (Google Haritalar)
            </a>
          </section>
        ) : (
          <button className="birincil yuzen" onClick={() => enYakiniBul(filtre)}>
            En yakın {filtre ? TURLER[filtre].ad.toLocaleLowerCase('tr') + ' ' : ''}kutuyu bul
          </button>
        )}
      </main>
    </div>
  )
}
