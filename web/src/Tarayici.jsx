import { useEffect, useRef, useState } from 'react'
import jsQR from 'jsqr'
import { qrKodu } from './lib.js'
import Pencere from './Pencere.jsx'

const HATALAR = {
  NotAllowedError: 'Kamera izni verilmedi. Tarayıcı ayarlarından bu siteye kamera izni verip tekrar deneyin.',
  NotFoundError: 'Bu cihazda kamera bulunamadı.',
  NotReadableError: 'Kamera başka bir uygulama tarafından kullanılıyor.',
}

// Uygulama içinden kutu etiketi okutma: arka kamera görüntüsünü karelere bölüp jsQR ile çözer (iPhone'da da çalışır)
export default function Tarayici({ kapat, bulundu }) {
  const video = useRef(null)
  // getUserMedia yalnızca HTTPS'te (ya da localhost'ta) vardır
  const kameraVar = !!navigator.mediaDevices?.getUserMedia
  const [durum, setDurum] = useState(
    kameraVar ? 'Kamera açılıyor…' : 'Kamera bu tarayıcıda kullanılamıyor. Telefonun kamera uygulamasıyla QR kodu okutabilirsiniz.',
  )

  useEffect(() => {
    let akis
    let zamanlayici
    let bitti = false
    const tuval = document.createElement('canvas')
    const ctx = tuval.getContext('2d', { willReadFrequently: true })

    function tara() {
      const v = video.current
      if (bitti || !v) return
      if (v.readyState >= 2 && v.videoWidth) {
        // küçültülmüş kare yeterli ve telefonda hızlı
        const olcek = Math.min(1, 640 / v.videoWidth)
        tuval.width = Math.round(v.videoWidth * olcek)
        tuval.height = Math.round(v.videoHeight * olcek)
        ctx.drawImage(v, 0, 0, tuval.width, tuval.height)
        const sonuc = jsQR(ctx.getImageData(0, 0, tuval.width, tuval.height).data, tuval.width, tuval.height, { inversionAttempts: 'dontInvert' })
        if (sonuc) {
          const kod = qrKodu(sonuc.data)
          if (kod) {
            bitti = true
            return bulundu(kod)
          }
          setDurum('Bu bir KTÜ Yeşil İz kutu etiketi değil. Kutunun üzerindeki QR kodunu okutun.')
        }
      }
      zamanlayici = setTimeout(tara, 200)
    }

    if (kameraVar) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        .then((a) => {
          akis = a
          if (bitti) return a.getTracks().forEach((t) => t.stop())
          video.current.srcObject = a
          return video.current.play().then(() => {
            setDurum('Kutunun üzerindeki QR kodunu çerçeveye getirin.')
            tara()
          })
        })
        .catch((err) => setDurum(HATALAR[err.name] || 'Kamera açılamadı. Telefonun kamera uygulamasıyla QR kodu okutabilirsiniz.'))
    }
    return () => {
      bitti = true
      clearTimeout(zamanlayici)
      akis?.getTracks().forEach((t) => t.stop())
    }
  }, [bulundu, kameraVar])

  return (
    <Pencere baslik="QR okut" kapat={kapat}>
      <div className="tarayici">
        <video ref={video} playsInline muted aria-label="Kamera görüntüsü" />
        <i aria-hidden="true" />
      </div>
      <p className="kaynak" role="status">
        {durum}
      </p>
    </Pencere>
  )
}
