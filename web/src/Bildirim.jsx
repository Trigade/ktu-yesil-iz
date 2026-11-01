import { useState } from 'react'
import { pb, hataMesaji } from './pb.js'
import Pencere from './Pencere.jsx'
import { SORUNLAR } from './lib.js'

// Telefonda çekilen fotoğrafı ~200 KB'a küçült; yeniden kodlama EXIF'teki konum bilgisini de siler.
async function kucult(dosya, enFazla = 1280) {
  const resim = await createImageBitmap(dosya)
  const oran = Math.min(1, enFazla / Math.max(resim.width, resim.height))
  const tuval = document.createElement('canvas')
  tuval.width = Math.round(resim.width * oran)
  tuval.height = Math.round(resim.height * oran)
  tuval.getContext('2d').drawImage(resim, 0, 0, tuval.width, tuval.height)
  const blob = await new Promise((r) => tuval.toBlob(r, 'image/jpeg', 0.7))
  return new File([blob], 'foto.jpg', { type: 'image/jpeg' })
}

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
      const veri = { kutu: kutu.id, kullanici: pb.authStore.record.id, tur, aciklama: aciklama.trim() }
      if (foto) veri.foto = await kucult(foto)
      await pb.collection('bildirimler').create(veri)
      setBitti(true)
    } catch (err) {
      setHata(hataMesaji(err, 'Bildirim gönderilemedi, tekrar deneyin.'))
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
    <Pencere baslik={`Sorun bildir: ${kutu.ad}`} kapat={kapat}>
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
