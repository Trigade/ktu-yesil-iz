import { useEffect, useState } from 'react'
import { CircleMarker, MapContainer, TileLayer, useMapEvents } from 'react-leaflet'
import { konumAl } from './konum.js'
import { api } from './api.js'
import Pencere from './Pencere.jsx'
import { KATMANLAR, KUTU_TURLERI, MERKEZ, TURLER, araRehber } from './lib.js'

const BOS = {
  kutular: { ad: '', konum: '', turler: [], tarif: '', pasif: false },
  rehber: { ad: '', es_anlamlilar: '', kutu: 'genel', gerekce: '', kaynak: '', dogrulandi: false },
}

// Google Haritalar'dan kopyalanan "40.9953, 39.7745" → { lat, lon }
function konumOku(s) {
  const [lat, lon, fazla] = s.split(/[,\s]+/).filter(Boolean).map(Number)
  return fazla === undefined && Number.isFinite(lat) && Number.isFinite(lon) ? { lat, lon } : null
}

// Görevli kutu konumunu uydu görüntüsünde dokunarak seçer
function Tikla({ sec }) {
  useMapEvents({ click: (e) => sec(e.latlng.lat, e.latlng.lng) })
  return null
}

function KonumSec({ deger, degistir }) {
  const k = konumOku(deger)
  const sec = (lat, lon) => degistir(`${lat.toFixed(6)}, ${lon.toFixed(6)}`)
  return (
    <div className="konum-sec">
      <MapContainer center={k ? [k.lat, k.lon] : MERKEZ} zoom={k ? 18 : 16} className="mini-harita">
        <TileLayer {...KATMANLAR.uydu} maxZoom={19} />
        <Tikla sec={sec} />
        {k && <CircleMarker center={[k.lat, k.lon]} radius={8} pathOptions={{ color: '#fff', weight: 3, fillColor: '#e53935', fillOpacity: 1 }} />}
      </MapContainer>
      <button
        type="button"
        className="ikincil"
        onClick={() => konumAl().then((c) => sec(c.latitude, c.longitude), (err) => alert(err.message))}
      >
        📍 Konumumu kullan
      </button>
    </div>
  )
}

export default function Yonetim({ tur, kapat }) {
  const [liste, setListe] = useState([])
  const [form, setForm] = useState(null) // { id?, ...alanlar }
  const [hata, setHata] = useState('')
  const [yenile, setYenile] = useState(0)
  const [ara, setAra] = useState('')
  const [sadeceBekleyen, setSadeceBekleyen] = useState(false)
  const kutuMu = tur === 'kutular'

  useEffect(() => {
    api(kutuMu ? '/api/yonetim/kutular' : '/api/rehber')
      .then(setListe)
      .catch(() => setHata('Liste yüklenemedi.'))
  }, [kutuMu, yenile])

  function duzenle(k) {
    setHata('')
    setForm(kutuMu && k.id ? { ...k, konum: `${k.konum.lat}, ${k.konum.lon}`, yeniQr: false } : { ...k })
  }

  async function kaydet(e) {
    e.preventDefault()
    setHata('')
    let body = form
    if (kutuMu) {
      const konum = konumOku(form.konum)
      if (!konum) return setHata('Konumu Google Haritalar’dan kopyalandığı gibi yapıştırın: 40.9953, 39.7745')
      body = { ...form, ...konum }
    }
    try {
      const yol = `/api/yonetim/${tur}${form.id ? `/${form.id}` : ''}`
      await api(yol, { method: form.id ? 'PATCH' : 'POST', body })
      setForm(null)
      setYenile((n) => n + 1)
    } catch (err) {
      setHata(err.message)
    }
  }

  async function testleriKaldir() {
    const n = liste.filter((k) => k.test).length
    if (!confirm(`${n} test kutusu ve bunlara ait bildirimler kalıcı olarak silinsin mi? Bu geri alınamaz.`)) return
    try {
      await api('/api/yonetim/test-kutular', { method: 'DELETE' })
      setYenile((x) => x + 1)
    } catch (err) {
      setHata(err.message)
    }
  }

  async function sil() {
    if (!confirm(`"${form.ad}" rehberden silinsin mi?`)) return
    try {
      await api(`/api/yonetim/rehber/${form.id}`, { method: 'DELETE' })
      setForm(null)
      setYenile((n) => n + 1)
    } catch (err) {
      setHata(err.message)
    }
  }

  const alan = (ad) => ({ value: form[ad], onChange: (e) => setForm({ ...form, [ad]: e.target.value }) })
  const isaret = (ad) => ({ checked: form[ad], onChange: (e) => setForm({ ...form, [ad]: e.target.checked }) })

  if (form) {
    return (
      <Pencere baslik={form.id ? `Düzenle: ${form.ad}` : kutuMu ? 'Yeni kutu' : 'Yeni rehber kaydı'} kapat={() => setForm(null)}>
        <form onSubmit={kaydet}>
          <label>
            Ad
            <input required maxLength={120} {...alan('ad')} />
          </label>
          {kutuMu ? (
            <>
              <label>
                Konum: haritada kutunun yerine dokunun ya da Google Haritalar'dan kopyalayıp yapıştırın
                <input required placeholder="40.9953, 39.7745" {...alan('konum')} />
              </label>
              <KonumSec deger={form.konum} degistir={(konum) => setForm({ ...form, konum })} />
              <fieldset>
                <legend>Türler</legend>
                {KUTU_TURLERI.map((t) => (
                  <label key={t} className="secenek">
                    <input
                      type="checkbox"
                      checked={form.turler.includes(t)}
                      onChange={(e) =>
                        setForm({ ...form, turler: e.target.checked ? [...form.turler, t] : form.turler.filter((x) => x !== t) })
                      }
                    />
                    {TURLER[t].ad}
                  </label>
                ))}
              </fieldset>
              <label>
                Tarif (ör. Fen Fakültesi A Blok girişi, merdiven yanı)
                <input maxLength={500} {...alan('tarif')} />
              </label>
              <label className="secenek">
                <input type="checkbox" {...isaret('pasif')} />
                Pasif (kutu kaldırıldı; haritada görünmez)
              </label>
              {form.id && (
                <label className="secenek">
                  <input type="checkbox" {...isaret('yeniQr')} />
                  QR kodunu yenile (eski etiket çalışmaz, yenisini basın)
                </label>
              )}
            </>
          ) : (
            <>
              <label>
                Eş anlamlılar (virgülle; arama bunlarda da çalışır)
                <input maxLength={500} {...alan('es_anlamlilar')} />
              </label>
              <label>
                Hangi kutu?
                <select {...alan('kutu')}>
                  {Object.entries(TURLER).map(([t, { ad }]) => (
                    <option key={t} value={t}>
                      {ad}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Gerekçe
                <textarea rows={3} maxLength={1000} {...alan('gerekce')} />
              </label>
              <label>
                Kaynak
                <input maxLength={500} {...alan('kaynak')} />
              </label>
              <label className="secenek">
                <input type="checkbox" {...isaret('dogrulandi')} />
                Biyoloji ekibi doğruladı (yarışmada sorulur)
              </label>
            </>
          )}
          {hata && <p className="hata">{hata}</p>}
          <button className="birincil">Kaydet</button>
          {form.id && !kutuMu && (
            <button type="button" className="link" onClick={sil}>
              Bu kaydı sil
            </button>
          )}
        </form>
      </Pencere>
    )
  }

  // shortcut: ilk 200 kayıt gösterilir, gerisi aramayla bulunur; liste binlerce kayda çıkarsa sunucuda sayfala
  const gorunen = kutuMu
    ? liste
    : (ara.trim() ? araRehber(liste, ara) : liste).filter((k) => !sadeceBekleyen || !k.dogrulandi).slice(0, 200)

  return (
    <Pencere baslik={kutuMu ? 'Kutular' : 'Rehber'} kapat={kapat}>
      <button className="birincil" onClick={() => duzenle(BOS[tur])}>
        {kutuMu ? 'Yeni kutu ekle' : 'Yeni kayıt ekle'}
      </button>
      {hata && <p className="hata">{hata}</p>}
      {kutuMu && liste.some((k) => k.test) && (
        <button className="ikincil tam" onClick={testleriKaldir}>
          Krokiden eklenen test kutularını kaldır ({liste.filter((k) => k.test).length})
        </button>
      )}
      {!kutuMu && (
        <>
          <input type="search" placeholder="Rehberde ara…" aria-label="Rehberde ara" value={ara} onChange={(e) => setAra(e.target.value)} />
          <label className="onay">
            <input type="checkbox" checked={sadeceBekleyen} onChange={(e) => setSadeceBekleyen(e.target.checked)} />
            <span>
              Yalnızca doğrulanmamışlar ({liste.filter((k) => !k.dogrulandi).length} / {liste.length})
            </span>
          </label>
        </>
      )}
      <ul className="yonetim-liste">
        {gorunen.map((k) => (
          <li key={k.id}>
            <button className="link" onClick={() => duzenle(k)}>
              {k.ad}
            </button>
            <span className="kaynak">
              {kutuMu ? (k.pasif ? 'pasif' : k.turler.map((t) => TURLER[t].ad).join(', ')) : `${TURLER[k.kutu].ad}${k.dogrulandi ? '' : ' · doğrulanmadı'}`}
            </span>
          </li>
        ))}
      </ul>
    </Pencere>
  )
}
