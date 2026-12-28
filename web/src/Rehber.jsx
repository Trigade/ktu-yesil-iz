import Simge from './Simge.jsx'
import { useEffect, useMemo, useState } from 'react'
import { api } from './api.js'
import { kucult } from './foto.js'
import { KUTU_TURLERI, TURLER, araRehber } from './lib.js'
import Pencere from './Pencere.jsx'

export function TurEtiketi({ tur }) {
  return (
    <span className="etiket" style={{ '--renk': TURLER[tur].renk }}>
      <i className="nokta" /> {TURLER[tur].ad}
    </span>
  )
}

// Türün kampüste nereye götürüleceği: haritada kutu, genel çöp ya da teslim noktası
function Nereye({ tur, kutular, bul }) {
  if (KUTU_TURLERI.includes(tur) && kutular.some((k) => k.turler.includes(tur)))
    return (
      <button className="birincil" onClick={() => bul(tur)}>
        Haritada en yakın {TURLER[tur].ad.toLocaleLowerCase('tr')} kutusunu göster
      </button>
    )
  if (tur === 'genel') return <p className="kaynak">Genel çöp kutusuna (siyah kutu) atın.</p>
  return <p className="kaynak">Kampüste bu tür için kutu yok; yukarıda yazan teslim noktasına götürün.</p>
}

// Atığın fotoğrafını çekip hangi kutuya gideceğini sorma (server/gorsel.js); sunucuda anahtar yoksa hiç görünmez
function FotoTani({ kullanici, girisAc, kutular, bul }) {
  const [acik, setAcik] = useState(false)
  const [onizleme, setOnizleme] = useState(null)
  const [sonuc, setSonuc] = useState(null)
  const [hata, setHata] = useState('')
  const [bekle, setBekle] = useState(false)

  useEffect(() => {
    api('/api/gorsel').then((o) => setAcik(o.acik), () => {})
  }, [])
  useEffect(() => () => onizleme && URL.revokeObjectURL(onizleme), [onizleme])

  async function sor(dosya) {
    setSonuc(null)
    setHata('')
    setBekle(true)
    try {
      const foto = await kucult(dosya, 1024).catch(() => {
        throw new Error('Bu dosya fotoğraf olarak açılamadı.')
      })
      setOnizleme(URL.createObjectURL(foto))
      const form = new FormData()
      form.set('foto', foto)
      setSonuc(await api('/api/gorsel', { method: 'POST', form }))
    } catch (err) {
      setHata(err.message)
    } finally {
      setBekle(false)
    }
  }

  if (!acik) return null
  return (
    <section className="foto-tani" aria-label="Fotoğrafla sor">
      {kullanici ? (
        <label className={`birincil${bekle ? ' bekliyor' : ''}`}>
          <Simge ad="kamera" /> {bekle ? 'Fotoğrafa bakılıyor…' : 'Fotoğrafını çek, nereye atılacağını söyleyelim'}
          <input
            type="file"
            accept="image/*"
            disabled={bekle}
            onChange={(e) => {
              const dosya = e.target.files[0]
              e.target.value = '' // aynı fotoğraf yeniden seçilebilsin
              if (dosya) sor(dosya)
            }}
          />
        </label>
      ) : (
        <button className="birincil" onClick={girisAc}>
          <Simge ad="kamera" /> Fotoğrafla sormak için giriş yap
        </button>
      )}
      <p className="kaynak">Fotoğraf yapay zekâ servisine (Anthropic) gönderilir, bizde saklanmaz. Kişileri ve belgeleri çekmeyin.</p>
      <div aria-live="polite">
        {hata && <p className="hata">{hata}</p>}
        {sonuc && (
          <article className="foto-sonuc">
            <img src={onizleme} alt="Gönderdiğiniz fotoğraf" />
            <div>
              {sonuc.tur === 'belirsiz' ? (
                <strong>Emin olamadım</strong>
              ) : (
                <>
                  <strong>{sonuc.ad}</strong>
                  <p>
                    <TurEtiketi tur={sonuc.tur} /> {TURLER[sonuc.tur].kutu}
                  </p>
                </>
              )}
              <p>{sonuc.neden}</p>
            </div>
            {sonuc.tur !== 'belirsiz' && <Nereye tur={sonuc.tur} kutular={kutular} bul={bul} />}
            <p className="kaynak">Yapay zekâ yanılabilir; emin değilseniz aşağıda adıyla arayın.</p>
          </article>
        )}
      </div>
    </section>
  )
}

// "Bunu nereye atmalıyım?": arama + renkli kutu kartları (sunum ekibinin tasarımından)
export default function Rehber({ rehber, kutular, bul, kullanici, girisAc }) {
  const [sorgu, setSorgu] = useState('')
  const [tur, setTur] = useState(null)
  const sonuclar = useMemo(() => {
    const liste = sorgu.trim() ? araRehber(rehber, sorgu) : tur ? rehber : []
    return (tur ? liste.filter((r) => r.kutu === tur) : liste).slice(0, 60)
  }, [rehber, sorgu, tur])

  return (
    <Pencere baslik="Atık Rehberi" sayfa>
      <FotoTani kullanici={kullanici} girisAc={girisAc} kutular={kutular} bul={bul} />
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
              <Nereye tur={r.kutu} kutular={kutular} bul={bul} />
            </article>
          ))}
        </section>
      )}
    </Pencere>
  )
}
