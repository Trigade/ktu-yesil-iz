import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { pb } from './pb.js'
import Pencere from './Pencere.jsx'

// Görevli için yazdırılabilir QR etiketleri. Etiket, yazdırıldığı adresi içerir.
export default function Etiketler({ kapat }) {
  const [etiketler, setEtiketler] = useState([])
  const [hata, setHata] = useState('')
  const yerel = /^(localhost|127\.|\[::1\])/.test(location.hostname)

  useEffect(() => {
    pb.send('/api/yesiliz/qr-etiketleri', {})
      .then((kutular) =>
        Promise.all(
          kutular.map(async (k) => ({
            ...k,
            resim: await QRCode.toDataURL(`${location.origin}/?qr=${k.qr}`, { margin: 1, width: 300 }),
          })),
        ),
      )
      .then(setEtiketler)
      .catch(() => setHata('Etiketler yüklenemedi.'))
  }, [])

  return (
    <Pencere baslik="QR etiketleri" kapat={kapat}>
      {yerel && (
        <p className="uyari">
          Bu adres yalnızca bu bilgisayarda çalışır. Etiketleri yayındaki (ngrok) adresten açıp yazdırın, yoksa telefonlar
          okutamaz.
        </p>
      )}
      {hata && <p className="hata">{hata}</p>}
      <button className="birincil" onClick={() => window.print()} disabled={!etiketler.length}>
        Yazdır
      </button>
      <div className="etiketler">
        {etiketler.map((k) => (
          <figure key={k.id}>
            <img src={k.resim} alt={`${k.ad} QR kodu`} />
            <figcaption>
              <strong>KTÜ Yeşil İz</strong>
              <span>{k.ad}</span>
              <span>Okut, puan kazan</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </Pencere>
  )
}
