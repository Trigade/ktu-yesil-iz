import Simge from './Simge.jsx'
import { useEffect, useState } from 'react'
import { api } from './api.js'
import { ESDEGER } from './lib.js'
import Pencere from './Pencere.jsx'

const sayi = (n, b = 1) => (n || 0).toLocaleString('tr-TR', { maximumFractionDigits: b })

function Kartlar({ t }) {
  return (
    <div className="eko-kartlar">
      <div>
        <i aria-hidden="true"><Simge ad="su" /></i>
        <strong>{sayi(t.su)}</strong>
        <span>litre su korundu</span>
      </div>
      <div>
        <i aria-hidden="true"><Simge ad="dunya" /></i>
        <strong>{sayi(t.co2, 2)}</strong>
        <span>kg CO₂ atmosfere salınmadı</span>
      </div>
      <div>
        <i aria-hidden="true"><Simge ad="rehber" /></i>
        <strong>{sayi(t.adet, 0)}</strong>
        <span>atık geri dönüşüme gitti</span>
      </div>
    </div>
  )
}

// Yalnızca konumu doğrulanmış QR okutmalarında seçilen atıklardan hesaplanır (elle sayı girilemez)
export default function Eko({ kullanici }) {
  const [eko, setEko] = useState(null)
  const [hata, setHata] = useState('')

  useEffect(() => {
    api('/api/eko')
      .then(setEko)
      .catch(() => setHata('Eko Sayaç yüklenemedi.'))
  }, [kullanici])

  return (
    <Pencere baslik="Eko Sayaç" sayfa>
      <p className="kaynak">Kutudaki QR kodunu okutup ne attığını seçtiğinde, kazandırdığın su ve önlediğin CO₂ burada birikir.</p>
      {hata && <p className="hata">{hata}</p>}
      {eko && (
        <>
          {eko.ben ? (
            <>
              <h3>Senin katkın</h3>
              <Kartlar t={eko.ben} />
              <h3>Bu ne demek?</h3>
              <ul className="esdeger">
                <li>
                  <Simge ad="su" /> <strong>{sayi(eko.ben.su / ESDEGER.dusL)}</strong> duşluk su
                </li>
                <li>
                  <Simge ad="agac" /> <strong>{sayi(eko.ben.co2 / ESDEGER.agacGunKg)}</strong> ağacın 1 günlük CO₂ emilimi
                </li>
                <li>
                  <Simge ad="araba" /> <strong>{sayi(eko.ben.co2 / ESDEGER.arabaKmKg)}</strong> km araba yolculuğu kadar CO₂
                </li>
              </ul>
            </>
          ) : (
            <p className="kaynak">Kendi katkını görmek için giriş yap.</p>
          )}
          <h3>
            <Simge ad="okul" /> Tüm kampüsün katkısı
          </h3>
          <Kartlar t={eko.kampus} />
        </>
      )}
      <p className="kaynak">Değerler yaklaşıktır; atık başına ortalama katsayılarla hesaplanır.</p>
    </Pencere>
  )
}
