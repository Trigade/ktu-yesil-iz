import { useEffect, useState } from 'react'
import { api, tokenAyarla } from './api.js'
import Pencere from './Pencere.jsx'
import { FAKULTELER, ROZETLER } from './lib.js'

export default function Puan({ kullanici, kullaniciGuncelle, kapat, girisAc, quizAc }) {
  const [lig, setLig] = useState([])
  const [ben, setBen] = useState({ puanlar: [], buAy: 0 })
  const [fakulte, setFakulte] = useState('')
  const [hata, setHata] = useState('')

  useEffect(() => {
    api('/api/lig')
      .then(setLig)
      .catch(() => setHata('Lig yüklenemedi.'))
  }, [])

  useEffect(() => {
    if (!kullanici) return
    api('/api/ben')
      .then(setBen)
      .catch(() => setHata('Puanlar yüklenemedi.'))
  }, [kullanici])

  async function fakulteKaydet() {
    try {
      kullaniciGuncelle(await api('/api/ben', { method: 'PATCH', body: { fakulte } }))
    } catch (err) {
      setHata(err.message)
    }
  }

  async function hesabiSil() {
    if (!confirm('Hesabınız, bildirimleriniz ve puanlarınız kalıcı olarak silinecek. Emin misiniz?')) return
    try {
      await api('/api/ben', { method: 'DELETE' })
      tokenAyarla(null)
      kullaniciGuncelle(null)
      kapat()
    } catch (err) {
      setHata(err.message)
    }
  }

  const { puanlar, buAy } = ben
  const toplam = puanlar.reduce((t, p) => t + p.puan, 0)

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
      {kullanici && (
        <button className="link" onClick={hesabiSil}>
          Hesabımı ve verilerimi sil
        </button>
      )}
    </Pencere>
  )
}
