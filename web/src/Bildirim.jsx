import { useState } from 'react'
import { api } from './api.js'
import { kucult } from './foto.js'
import Pencere from './Pencere.jsx'
import { SORUNLAR } from './lib.js'

export default function Bildirim({ kutu, kapat }) {
  const [tur, setTur] = useState('dolu')
  const [aciklama, setAciklama] = useState('')
  const [foto, setFoto] = useState(null)
  const [hata, setHata] = useState('')
  const [bekle, setBekle] = useState(false)
  const [bitti, setBitti] = useState(false)

  async function gonder(e) {
    e.preventDefault()
    setHata('')
    setBekle(true)
    try {
      const form = new FormData()
      form.set('kutu', kutu.id)
      form.set('tur', tur)
      form.set('aciklama', aciklama.trim())
      if (foto) form.set('foto', await kucult(foto))
      await api('/api/bildirimler', { method: 'POST', form })
      setBitti(true)
    } catch (err) {
      setHata(err.message)
    } finally {
      setBekle(false)
    }
  }

  if (bitti) {
    return (
      <Pencere baslik="Teşekkürler!" kapat={kapat}>
        <p>Bildiriminiz görevlilere iletildi.</p>
        <button className="birincil" onClick={kapat}>
          Tamam
        </button>
      </Pencere>
    )
  }

  return (
    <Pencere baslik={`Bildirim: ${kutu.ad}`} kapat={kapat}>
      <form onSubmit={gonder}>
        <fieldset>
          <legend>Sorun nedir?</legend>
          {Object.entries(SORUNLAR).map(([deger, ad]) => (
            <label key={deger} className="secenek">
              <input type="radio" name="tur" value={deger} checked={tur === deger} onChange={() => setTur(deger)} />
              {ad}
            </label>
          ))}
        </fieldset>
        <label>
          Açıklama (isteğe bağlı)
          <textarea maxLength={300} rows={3} value={aciklama} onChange={(e) => setAciklama(e.target.value)} />
        </label>
        <label>
          Fotoğraf (isteğe bağlı)
          <input type="file" accept="image/*" capture="environment" onChange={(e) => setFoto(e.target.files[0] || null)} />
        </label>
        {hata && <p className="hata">{hata}</p>}
        <button className="birincil" disabled={bekle}>
          {bekle ? 'Gönderiliyor…' : 'Bildirimi gönder'}
        </button>
      </form>
    </Pencere>
  )
}
