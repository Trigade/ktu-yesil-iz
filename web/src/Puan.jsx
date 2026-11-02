import { useEffect, useState } from 'react'
import { pb, hataMesaji } from './pb.js'
import Pencere from './Pencere.jsx'
import { FAKULTELER, ROZETLER } from './lib.js'

export default function Puan({ kullanici, kapat, girisAc, quizAc }) {
  const [lig, setLig] = useState([])
  const [puanlar, setPuanlar] = useState([])
  const [fakulte, setFakulte] = useState('')
  const [hata, setHata] = useState('')
  // "2026-11": lig gibi UTC ayına göre
  const [ay] = useState(() => new Date().toISOString().slice(0, 7))

  useEffect(() => {
    pb.collection('lig')
      .getFullList({ sort: '-puan' })
      .then(setLig)
      .catch(() => setHata('Lig yüklenemedi.'))
  }, [])

  useEffect(() => {
    if (!kullanici) return
    pb.collection('puanlar')
      .getFullList({ sort: '-created' })
      .then(setPuanlar)
      .catch(() => setHata('Puanlar yüklenemedi.'))
  }, [kullanici])

  async function fakulteKaydet() {
    try {
      // SDK oturumdaki kaydı da günceller
      await pb.collection('users').update(kullanici.id, { fakulte })
    } catch (err) {
      setHata(hataMesaji(err, 'Fakülte kaydedilemedi.'))
    }
  }

  const toplam = puanlar.reduce((t, p) => t + p.puan, 0)
  const buAy = puanlar.filter((p) => p.created.startsWith(ay)).reduce((t, p) => t + p.puan, 0)

  return (
    <Pencere baslik="Puanlar ve fakülte ligi" kapat={kapat}>
      {hata && <p className="hata">{hata}</p>}
      {kullanici ? (
        <>
          <div className="istatistik">
            <div>
              <strong>{toplam}</strong>
              <span>toplam puan</span>
            </div>
            <div>
              <strong>{buAy}</strong>
              <span>bu ay</span>
            </div>
          </div>
          {kullanici.fakulte ? (
            <p className="kaynak">Fakülten: {FAKULTELER[kullanici.fakulte]}</p>
          ) : (
            <div className="satir">
              <select value={fakulte} onChange={(e) => setFakulte(e.target.value)} aria-label="Fakülte">
                <option value="">Fakülteni seç (lig için)</option>
                {Object.entries(FAKULTELER).map(([k, ad]) => (
                  <option key={k} value={k}>
                    {ad}
                  </option>
                ))}
              </select>
              <button className="birincil kucuk" disabled={!fakulte} onClick={fakulteKaydet}>
                Kaydet
              </button>
            </div>
          )}
          {!kullanici.fakulte && <p className="kaynak">Fakülte bir kez seçilir, sonradan değiştirilemez.</p>}

          <h3>Rozetler</h3>
          <ul className="rozetler">
            {ROZETLER.map((r) => (
              <li key={r.ad} className={r.kazanildi(puanlar) ? 'kazanildi' : ''}>
                <strong>{r.ad}</strong>
                <span>{r.aciklama}</span>
              </li>
            ))}
          </ul>
          <button className="ikincil tam" onClick={quizAc}>
            Haftalık bilgi yarışması
          </button>
        </>
      ) : (
        <button className="birincil" onClick={girisAc}>
          Puan toplamak için giriş yap
        </button>
      )}

      <h3>Fakülte ligi (bu ay)</h3>
      {lig.length === 0 ? (
        <p className="bos">Bu ay henüz puan yok.</p>
      ) : (
        <ol className="lig">
          {lig.map((f) => (
            <li key={f.id}>
              <span>{FAKULTELER[f.id] || f.id}</span>
              <strong>{f.puan}</strong>
              <span className="kaynak">{f.kisi} kişi</span>
            </li>
          ))}
        </ol>
      )}
      <p className="kaynak">
        Puan nasıl kazanılır: kutudaki QR'ı okut (5, günde en çok 3 kutu), onaylanan sorun bildirimi (10), haftalık bilgi
        yarışması (doğru başına 2).
      </p>
    </Pencere>
  )
}
