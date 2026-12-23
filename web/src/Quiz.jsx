import { useEffect, useState } from 'react'
import { api } from './api.js'
import Pencere from './Pencere.jsx'
import { TURLER } from './lib.js'

export default function Quiz({ kapat }) {
  const [sorular, setSorular] = useState(null)
  const [imza, setImza] = useState('')
  const [cevaplar, setCevaplar] = useState({})
  const [sonuc, setSonuc] = useState(null)
  const [hata, setHata] = useState('')
  const [bekle, setBekle] = useState(false)

  useEffect(() => {
    api('/api/quiz')
      .then((o) => {
        setSorular(o.sorular)
        setImza(o.imza)
      })
      .catch(() => setHata('Sorular yüklenemedi.'))
  }, [])

  async function gonder(e) {
    e.preventDefault()
    setHata('')
    setBekle(true)
    try {
      setSonuc(await api('/api/quiz', { method: 'POST', body: { cevaplar, imza } }))
    } catch (err) {
      setHata(err.message)
    } finally {
      setBekle(false)
    }
  }

  return (
    <Pencere baslik="Haftalık bilgi yarışması" kapat={kapat}>
      {hata && <p className="hata">{hata}</p>}
      {sorular?.length === 0 && <p className="bos">Henüz soru yok.</p>}
      {sorular?.length > 0 && (
        <form onSubmit={gonder}>
          <p className="kaynak">Her doğru cevap 2 puan. Puan haftada bir kez verilir.</p>
          {sorular.map((s) => {
            const dogru = sonuc?.dogrular[s.id]
            // bilgi sorusu: seçenekler sorunun kendisinde; rehber sorusu: kutu türleri
            const secenekler = s.soru ? s.secenekler.map((ad, i) => [String(i), ad]) : Object.entries(TURLER).map(([t, { ad }]) => [t, ad])
            const dogruAd = dogru && Object.fromEntries(secenekler)[dogru]
            return (
              <label key={s.id}>
                {s.soru || `${s.ad} hangi kutuya?`}
                <select
                  required
                  disabled={!!sonuc}
                  value={cevaplar[s.id] || ''}
                  onChange={(e) => setCevaplar({ ...cevaplar, [s.id]: e.target.value })}
                >
                  <option value="">Seçin…</option>
                  {secenekler.map(([deger, ad]) => (
                    <option key={deger} value={deger}>
                      {ad}
                    </option>
                  ))}
                </select>
                {dogru && (
                  <span className={dogru === cevaplar[s.id] ? 'dogru' : 'hata'}>
                    {dogru === cevaplar[s.id] ? 'Doğru' : `Yanlış, doğrusu: ${dogruAd}`}
                  </span>
                )}
                {sonuc?.aciklamalar?.[s.id] && <span className="kaynak">{sonuc.aciklamalar[s.id]}</span>}
              </label>
            )
          })}
          {sonuc ? (
            <>
              <p>
                <strong>
                  {sonuc.dogru}/{sorular.length} doğru.
                </strong>{' '}
                {sonuc.tekrar ? 'Bu haftanın puanını zaten aldın.' : `+${sonuc.puan} puan`}
              </p>
              <button type="button" className="birincil" onClick={kapat}>
                Tamam
              </button>
            </>
          ) : (
            <button className="birincil" disabled={bekle}>
              {bekle ? 'Gönderiliyor…' : 'Cevapları gönder'}
            </button>
          )}
        </form>
      )}
    </Pencere>
  )
}
