import { useEffect, useState } from 'react'
import { pb, hataMesaji } from './pb.js'
import Pencere from './Pencere.jsx'
import { SORUNLAR } from './lib.js'

const SEKMELER = { '': 'Bekleyen', onaylandi: 'Onaylanan', reddedildi: 'Reddedilen' }

export default function Gorevli({ kapat, goster, etiketAc }) {
  const [sekme, setSekme] = useState('')
  const [liste, setListe] = useState([])
  const [token, setToken] = useState('')
  const [hata, setHata] = useState('')

  useEffect(() => {
    Promise.all([
      pb.collection('bildirimler').getList(1, 50, { filter: pb.filter('durum = {:d}', { d: sekme }), sort: '-created', expand: 'kutu' }),
      pb.files.getToken(), // korumalı fotoğraflar için
    ])
      .then(([sonuc, t]) => {
        setListe(sonuc.items)
        setToken(t)
        setHata('')
      })
      .catch(() => setHata('Bildirimler yüklenemedi.'))
  }, [sekme])

  async function durumVer(b, durum) {
    try {
      await pb.collection('bildirimler').update(b.id, { durum })
      setListe((l) => l.filter((x) => x.id !== b.id))
    } catch (err) {
      setHata(hataMesaji(err, 'Durum güncellenemedi.'))
    }
  }

  return (
    <Pencere baslik="Bildirimler" kapat={kapat}>
      <nav className="filtreler sekmeler">
        {Object.entries(SEKMELER).map(([deger, ad]) => (
          <button key={deger} aria-pressed={sekme === deger} onClick={() => setSekme(deger)}>
            {ad}
          </button>
        ))}
      </nav>
      <button className="ikincil tam" onClick={etiketAc}>
        QR etiketlerini yazdır
      </button>
      {hata && <p className="hata">{hata}</p>}
      {!hata && liste.length === 0 && <p className="bos">Bildirim yok.</p>}
      {liste.map((b) => {
        const kutu = b.expand?.kutu
        return (
          <article key={b.id} className="bildirim">
            <div className="satir">
              <strong>{SORUNLAR[b.tur]}</strong>
              <span className="kaynak">{new Date(b.created).toLocaleString('tr')}</span>
            </div>
            <p>{kutu ? kutu.ad : 'Kutu kaldırılmış veya pasif'}</p>
            {b.aciklama && <p className="kaynak">“{b.aciklama}”</p>}
            {b.foto && (
              <a href={pb.files.getURL(b, b.foto, { token })} target="_blank" rel="noopener noreferrer">
                <img src={pb.files.getURL(b, b.foto, { token })} alt="Bildirim fotoğrafı" />
              </a>
            )}
            <div className="satir">
              {kutu && (
                <button className="ikincil" onClick={() => goster(kutu)}>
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
        )
      })}
    </Pencere>
  )
}
