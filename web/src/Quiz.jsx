import { useEffect, useState } from 'react'
import { pb, hataMesaji } from './pb.js'
import Pencere from './Pencere.jsx'
import { TURLER } from './lib.js'

export default function Quiz({ kapat }) {
  const [sorular, setSorular] = useState(null)
  const [cevaplar, setCevaplar] = useState({})
  const [sonuc, setSonuc] = useState(null)
  const [hata, setHata] = useState('')
  const [bekle, setBekle] = useState(false)

  useEffect(() => {
    pb.send('/api/yesiliz/quiz', {})
      .then(setSorular)
      .catch(() => setHata('Sorular yüklenemedi.'))
  }, [])

  async function gonder(e) {
    e.preventDefault()
    setHata('')
    setBekle(true)
    try {
      setSonuc(await pb.send('/api/yesiliz/quiz', { method: 'POST', body: { cevaplar } }))
    } catch (err) {
      setHata(hataMesaji(err, 'Cevaplar gönderilemedi.'))
    } finally {
      setBekle(false)
    }
  }

  return (
    <Pencere baslik="Haftalık bilgi yarışması" kapat={kapat}>
      {hata && <p className="hata">{hata}</p>}
      {sorular?.length === 0 && <p className="bos">Henüz soru yok. Rehber biyoloji ekibince doğrulandıkça sorular eklenecek.</p>}
      {sorular?.length > 0 && (
        <form onSubmit={gonder}>
          <p className="kaynak">Her doğru cevap 2 puan. Puan haftada bir kez verilir.</p>
          {sorular.map((s) => {
            const dogru = sonuc?.dogrular[s.id]
            return (
              <label key={s.id}>
                {s.ad} hangi kutuya?
                <select
                  required
                  disabled={!!sonuc}
                  value={cevaplar[s.id] || ''}
                  onChange={(e) => setCevaplar({ ...cevaplar, [s.id]: e.target.value })}
                >
                  <option value="">Seçin…</option>
                  {Object.entries(TURLER).map(([t, { ad }]) => (
                    <option key={t} value={t}>
                      {ad}
                    </option>
                  ))}
                </select>
                {dogru && (
                  <span className={dogru === cevaplar[s.id] ? 'dogru' : 'hata'}>
                    {dogru === cevaplar[s.id] ? 'Doğru' : `Yanlış, doğrusu: ${TURLER[dogru].ad}`}
                  </span>
                )}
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
