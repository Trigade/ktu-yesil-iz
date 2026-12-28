import { useEffect, useState } from 'react'
import { api } from './api.js'
import { konumAl } from './konum.js'
import { ATIKLAR, QR_ATIK_SINIRI, atikUygun } from './lib.js'
import Pencere from './Pencere.jsx'

const sayi = (n, b = 1) => n.toLocaleString('tr-TR', { maximumFractionDigits: b })

// Kutudaki QR etiketi uygulamayı ?qr=<kod> ile açar; puan için kutuya yakınlık sunucuda kontrol edilir.
// İsteğe bağlı "ne attın?" seçimi yalnızca Eko Sayaç'ı besler, puanı değiştirmez.
export default function Okut({ kod, kapat }) {
  const [kutu, setKutu] = useState(null)
  const [secim, setSecim] = useState({})
  const [durum, setDurum] = useState('')
  const [sonuc, setSonuc] = useState(null)
  const [bekle, setBekle] = useState(false)

  useEffect(() => {
    api(`/api/qr/${encodeURIComponent(kod)}`)
      .then(setKutu)
      .catch((err) => setDurum(err.message))
  }, [kod])

  const toplam = Object.values(secim).reduce((t, n) => t + n, 0)
  const ekle = (id, d) => setSecim((s) => ({ ...s, [id]: Math.max(0, (s[id] || 0) + d) }))

  async function dogrula() {
    setBekle(true)
    setDurum('Konum alınıyor…')
    try {
      const coords = await konumAl()
      const body = { kod, lat: coords.latitude, lon: coords.longitude, dogruluk: coords.accuracy, atiklar: secim }
      setSonuc(await api('/api/qr', { method: 'POST', body }))
      setDurum('')
    } catch (err) {
      setDurum(err.message)
    } finally {
      setBekle(false)
    }
  }

  if (sonuc) {
    return (
      <Pencere baslik={`+${sonuc.puan} puan!`} kapat={kapat}>
        <p>
          <strong>{sonuc.kutu}</strong> kutusunu kullandığın için teşekkürler. Bugün {sonuc.bugun}/3 kutu.
        </p>
        {sonuc.eko?.adet > 0 && (
          <div className="istatistik">
            <div>
              <strong>💧 {sayi(sonuc.eko.su)}</strong>
              <span>litre su korundu</span>
            </div>
            <div>
              <strong>🌍 {sayi(sonuc.eko.co2, 2)}</strong>
              <span>kg CO₂ önlendi</span>
            </div>
          </div>
        )}
        <button className="birincil" onClick={kapat}>
          Tamam
        </button>
      </Pencere>
    )
  }

  const uygun = kutu ? ATIKLAR.filter((a) => atikUygun(a, kutu.turler)) : []

  return (
    <Pencere baslik={kutu ? kutu.ad : 'Kutu QR kodu'} kapat={kapat}>
      {uygun.length > 0 && (
        <>
          <h3>Ne attın? (isteğe bağlı)</h3>
          <p className="kaynak">Seçtiklerin Eko Sayaç'ta korunan su ve CO₂ olarak görünür. Puanı değiştirmez; en çok {QR_ATIK_SINIRI} adet.</p>
          <ul className="sayac-liste">
            {uygun.map((a) => (
              <li key={a.id}>
                <span>
                  {a.emoji} {a.ad}
                </span>
                <button className="ikincil" onClick={() => ekle(a.id, -1)} disabled={!secim[a.id]} aria-label={`${a.ad} azalt`}>
                  −
                </button>
                <output aria-live="polite">{secim[a.id] || 0}</output>
                <button className="ikincil" onClick={() => ekle(a.id, 1)} disabled={toplam >= QR_ATIK_SINIRI} aria-label={`${a.ad} artır`}>
                  +
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <p>Puanı almak için kutunun yanında olduğunu doğrulaman gerekiyor. Konumun yalnızca bu kontrol için kullanılır, kaydedilmez.</p>
      <div className="alt-sabit">
        {durum && <p className={bekle ? 'kaynak' : 'hata'}>{durum}</p>}
        <button className="birincil" disabled={bekle || !kutu} onClick={dogrula}>
          {bekle ? 'Kontrol ediliyor…' : 'Konumumu doğrula ve puanı al'}
        </button>
      </div>
    </Pencere>
  )
}
