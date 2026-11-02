import { useState } from 'react'
import { pb, hataMesaji } from './pb.js'
import Pencere from './Pencere.jsx'

// Kutudaki QR etiketi uygulamayı ?qr=<kod> ile açar; puan için kutuya yakınlık sunucuda kontrol edilir.
export default function Okut({ kod, kapat }) {
  const [durum, setDurum] = useState('')
  const [sonuc, setSonuc] = useState(null)
  const [bekle, setBekle] = useState(false)

  function dogrula() {
    if (!navigator.geolocation) return setDurum('Tarayıcınız konum özelliğini desteklemiyor.')
    setBekle(true)
    setDurum('Konum alınıyor…')
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const body = { kod, lat: coords.latitude, lon: coords.longitude, dogruluk: coords.accuracy }
          setSonuc(await pb.send('/api/yesiliz/qr', { method: 'POST', body }))
          setDurum('')
        } catch (err) {
          setDurum(hataMesaji(err, 'Puan alınamadı, tekrar deneyin.'))
        } finally {
          setBekle(false)
        }
      },
      () => {
        setDurum('Konum izni verilmedi veya konum alınamadı.')
        setBekle(false)
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    )
  }

  if (sonuc) {
    return (
      <Pencere baslik={`+${sonuc.puan} puan!`} kapat={kapat}>
        <p>
          <strong>{sonuc.kutu}</strong> kutusunu kullandığın için teşekkürler. Bugün {sonuc.bugun}/3 kutu.
        </p>
        <button className="birincil" onClick={kapat}>
          Tamam
        </button>
      </Pencere>
    )
  }

  return (
    <Pencere baslik="Kutu QR kodu" kapat={kapat}>
      <p>Puanı almak için kutunun yanında olduğunu doğrulaman gerekiyor. Konumun yalnızca bu kontrol için kullanılır, kaydedilmez.</p>
      {durum && <p className={bekle ? 'kaynak' : 'hata'}>{durum}</p>}
      <button className="birincil" disabled={bekle} onClick={dogrula}>
        {bekle ? 'Kontrol ediliyor…' : 'Konumumu doğrula ve puanı al'}
      </button>
    </Pencere>
  )
}
