import Simge from './Simge.jsx'
import { useMemo, useState } from 'react'
import { KUTU_TURLERI, TURLER, araRehber } from './lib.js'
import Pencere from './Pencere.jsx'

export function TurEtiketi({ tur }) {
  return (
    <span className="etiket" style={{ '--renk': TURLER[tur].renk }}>
      <i className="nokta" /> {TURLER[tur].ad}
    </span>
  )
}

// "Bunu nereye atmalıyım?": arama + renkli kutu kartları (sunum ekibinin tasarımından)
export default function Rehber({ rehber, kutular, bul }) {
  const [sorgu, setSorgu] = useState('')
  const [tur, setTur] = useState(null)
  const sonuclar = useMemo(() => {
    const liste = sorgu.trim() ? araRehber(rehber, sorgu) : tur ? rehber : []
    return (tur ? liste.filter((r) => r.kutu === tur) : liste).slice(0, 60)
  }, [rehber, sorgu, tur])
  const kampusteVar = (t) => KUTU_TURLERI.includes(t) && kutular.some((k) => k.turler.includes(t))

  return (
    <Pencere baslik="Atık Rehberi" sayfa>
      <div className="arama-alani">
        <Simge ad="ara" />
        <input
          type="search"
          className="arama"
          value={sorgu}
          onChange={(e) => setSorgu(e.target.value)}
          placeholder="Bunu nereye atmalıyım? (ör. pil, fatura)"
          aria-label="Atık ara"
        />
      </div>
      <h3>Atık türleri</h3>

      <div className="kutu-kartlari" role="group" aria-label="Kutuya göre süz">
        {Object.entries(TURLER).map(([t, k]) => (
          <button key={t} title={k.kutu + ' · ' + k.aciklama} aria-pressed={tur === t} style={{ '--renk': k.renk }} onClick={() => setTur(tur === t ? null : t)}>
            <i className={`atik-resim ${t}`} aria-hidden="true" />
            <strong>{k.ad}</strong>
            <span><i className="nokta" /> {k.kutu}</span>
            <small>{k.aciklama}</small>
          </button>
        ))}
      </div>

      {(sorgu.trim() || tur) && (
        <section className="sonuclar" aria-live="polite">
          {sonuclar.length === 0 && <p className="bos">Rehberde bulunamadı. Bu atık henüz eklenmemiş olabilir.</p>}
          {sonuclar.length === 60 && <p className="kaynak">İlk 60 kayıt gösteriliyor; aramayla daraltın.</p>}
          {sonuclar.map((r) => (
            <article key={r.id}>
              <div className="satir">
                <strong>{r.ad}</strong>
                <TurEtiketi tur={r.kutu} />
              </div>
              {r.gerekce && <p>{r.gerekce}</p>}
              {r.kaynak && <p className="kaynak">Kaynak: {r.kaynak}</p>}
              {!r.dogrulandi && <p className="uyari">Bu bilgi henüz biyoloji ekibince doğrulanmadı.</p>}
              {kampusteVar(r.kutu) ? (
                <button className="birincil" onClick={() => bul(r.kutu)}>
                  Haritada en yakın {TURLER[r.kutu].ad.toLocaleLowerCase('tr')} kutusunu göster
                </button>
              ) : r.kutu === 'genel' ? (
                <p className="kaynak">Genel çöp kutusuna (siyah kutu) atın.</p>
              ) : (
                <p className="kaynak">Kampüste bu tür için kutu yok; yukarıda yazan teslim noktasına götürün.</p>
              )}
            </article>
          ))}
        </section>
      )}
    </Pencere>
  )
}
