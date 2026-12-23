import { useEffect, useState } from 'react'
import { api } from './api.js'
import Pencere from './Pencere.jsx'
import { SORUNLAR } from './lib.js'

const SEKMELER = { '': 'Bekleyen', onaylandi: 'Onaylanan', reddedildi: 'Reddedilen' }

// Fotoğraf yetki ister; <img src> başlık gönderemediği için blob olarak alınır
function Foto({ id }) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let u
    api(`/api/bildirimler/${id}/foto`)
      .then((blob) => setUrl((u = URL.createObjectURL(blob))))
      .catch(() => {})
    return () => u && URL.revokeObjectURL(u)
  }, [id])
  return url ? (
    <a href={url} target="_blank" rel="noopener noreferrer">
      <img src={url} alt="Bildirim fotoğrafı" />
    </a>
  ) : null
}

export default function Gorevli({ izinler, kapat, goster, etiketAc, yonetimAc }) {
  const bildirimVar = izinler.includes('bildirim')
  const [sekme, setSekme] = useState('')
  const [liste, setListe] = useState([])
  const [hata, setHata] = useState('')

  useEffect(() => {
    if (!bildirimVar) return
    api(`/api/bildirimler?durum=${sekme}`)
      .then((l) => {
        setListe(l)
        setHata('')
      })
      .catch(() => setHata('Bildirimler yüklenemedi.'))
  }, [sekme, bildirimVar])

  async function durumVer(b, durum) {
    try {
      await api(`/api/bildirimler/${b.id}`, { method: 'PATCH', body: { durum } })
      setListe((l) => l.filter((x) => x.id !== b.id))
    } catch (err) {
      setHata(err.message)
    }
  }

  return (
    <Pencere baslik="Yönetim paneli" kapat={kapat}>
      <div className="satir">
        {izinler.includes('kutu') && (
          <button className="ikincil" onClick={() => yonetimAc('kutular')}>
            Kutular
          </button>
        )}
        {izinler.includes('rehber') && (
          <button className="ikincil" onClick={() => yonetimAc('rehber')}>
            Rehber
          </button>
        )}
        {izinler.includes('kutu') && (
          <button className="ikincil" onClick={etiketAc}>
            QR etiketleri
          </button>
        )}
        {izinler.includes('rol') && (
          <button className="ikincil" onClick={() => yonetimAc('roller')}>
            Roller
          </button>
        )}
      </div>
      {bildirimVar && (
        <>
          <h3>Bildirimler</h3>
          <nav className="filtreler sekmeler">
            {Object.entries(SEKMELER).map(([deger, ad]) => (
              <button key={deger} aria-pressed={sekme === deger} onClick={() => setSekme(deger)}>
                {ad}
              </button>
            ))}
          </nav>
          {hata && <p className="hata">{hata}</p>}
          {!hata && liste.length === 0 && <p className="bos">Bildirim yok.</p>}
          {liste.map((b) => (
            <article key={b.id} className="bildirim">
              <div className="satir">
                <strong>{SORUNLAR[b.tur]}</strong>
                <span className="kaynak">{new Date(b.created).toLocaleString('tr')}</span>
              </div>
              <p>{b.kutu ? b.kutu.ad : 'Kutu pasif'}</p>
              {b.aciklama && <p className="kaynak">“{b.aciklama}”</p>}
              {b.foto && <Foto id={b.id} />}
              <div className="satir">
                {b.kutu && (
                  <button className="ikincil" onClick={() => goster(b.kutu)}>
                    Haritada göster
                  </button>
                )}
                {sekme === '' && (
                  <>
                    <button className="ikincil" onClick={() => durumVer(b, 'reddedildi')}>
                      Reddet
                    </button>
                    <button className="birincil kucuk" onClick={() => durumVer(b, 'onaylandi')}>
                      Onayla
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </>
      )}
    </Pencere>
  )
}
