import { useEffect, useState } from 'react'
import { api, tokenAyarla } from './api.js'
import Pencere from './Pencere.jsx'
import { FAKULTELER, ROLLER, ROZETLER, SORUNLAR } from './lib.js'

const DURUM = { '': 'İnceleniyor', onaylandi: 'Onaylandı (+10 puan)', reddedildi: 'Reddedildi' }
const PUAN_TURU = { qr: 'QR okutma', bildirim: 'Onaylanan bildirim', bilgi: 'Bilgi yarışması' }
const tarih = (t) => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })

// Giriş yapan için "Hesabım" (hesap, rozetler, bildirimler); herkes fakülte ligini görür
export default function Puan({ kullanici, kullaniciGuncelle, kapat, girisAc, quizAc, sayfa }) {
  const [sekme, setSekme] = useState(kullanici ? 'hesap' : 'lig')
  const [lig, setLig] = useState([])
  const [ben, setBen] = useState({ puanlar: [], buAy: 0, kullanici: null })
  const [bildirimler, setBildirimler] = useState(null)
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
      .catch(() => setHata('Hesap bilgileri yüklenemedi.'))
  }, [kullanici])

  useEffect(() => {
    if (sekme !== 'bildirimler' || bildirimler) return
    api('/api/ben/bildirimler')
      .then(setBildirimler)
      .catch(() => setHata('Bildirimler yüklenemedi.'))
  }, [sekme, bildirimler])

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
      kapat?.()
    } catch (err) {
      setHata(err.message)
    }
  }

  const { puanlar, buAy } = ben
  const toplam = puanlar.reduce((t, p) => t + p.puan, 0)
  const kazanilan = ROZETLER.filter((r) => r.kazanildi(puanlar)).length

  const hesap = (
    <>
      <dl className="bilgiler">
        <dt>E-posta</dt>
        <dd>{kullanici?.email}</dd>
        <dt>Fakülte</dt>
        <dd>{kullanici?.fakulte ? FAKULTELER[kullanici.fakulte] : 'Seçilmedi'}</dd>
        {ben.kullanici?.uyelik && (
          <>
            <dt>Üyelik</dt>
            <dd>{tarih(ben.kullanici.uyelik)}</dd>
          </>
        )}
        {kullanici?.rol && kullanici.rol !== 'ogrenci' && (
          <>
            <dt>Rol</dt>
            <dd>{ROLLER[kullanici.rol]}</dd>
          </>
        )}
      </dl>
      {!kullanici?.fakulte && (
        <>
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
          <p className="kaynak">Fakülte bir kez seçilir, sonradan değiştirilemez.</p>
        </>
      )}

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

      <h3>
        Rozetler ({kazanilan}/{ROZETLER.length})
      </h3>
      {/* Rozet görselleri koyu zemine basıldı (public/rozetler, zemin rengi --rozet-zemin); kazanılmamışlar gri */}
      <ul className="rozetler">
        {ROZETLER.map((r) => {
          const var_ = r.kazanildi(puanlar)
          return (
            <li key={r.ad} className={var_ ? 'kazanildi' : ''}>
              <img src={`/rozetler/${r.gorsel}.jpg`} alt={`${r.ad} rozeti${var_ ? '' : ' (henüz kazanılmadı)'}`} width="240" height="218" loading="lazy" />
              <span>{r.aciklama}</span>
            </li>
          )
        })}
      </ul>
      <button className="ikincil tam" onClick={quizAc}>
        Haftalık bilgi yarışması
      </button>

      <h3>Puan geçmişi</h3>
      {puanlar.length === 0 ? (
        <p className="bos">Henüz puan yok. Kutudaki QR kodunu okutarak başlayabilirsin.</p>
      ) : (
        <ul className="gecmis">
          {puanlar.slice(0, 30).map((p, i) => (
            <li key={i}>
              <span>{PUAN_TURU[p.tur] || p.tur}</span>
              <span className="kaynak">{tarih(p.created)}</span>
              <strong>+{p.puan}</strong>
            </li>
          ))}
        </ul>
      )}

      <button className="link" onClick={hesabiSil}>
        Hesabımı ve verilerimi sil
      </button>
    </>
  )

  const bildirimListesi =
    bildirimler === null ? (
      <p className="bos">Yükleniyor…</p>
    ) : bildirimler.length === 0 ? (
      <p className="bos">Henüz bildirim yapmadın. Haritada bir kutuya dokunup "Sorun / istek bildir"i seçebilirsin.</p>
    ) : (
      <ul className="gecmis bildirimlerim">
        {bildirimler.map((b) => (
          <li key={b.id}>
            <div className="satir">
              <strong>{SORUNLAR[b.tur] || b.tur}</strong>
              <span className={`durum-etiketi ${b.durum || 'bekliyor'}`}>{DURUM[b.durum] || b.durum}</span>
            </div>
            <span className="kaynak">
              {b.kutu} · {tarih(b.created)}
              {b.foto ? ' · fotoğraflı' : ''}
            </span>
            {b.aciklama && <p>{b.aciklama}</p>}
          </li>
        ))}
      </ul>
    )

  const ligListesi = (
    <>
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
        Puan nasıl kazanılır: kutudaki QR'ı okut (5, günde en çok 3 kutu), onaylanan bildirim (10), haftalık bilgi yarışması
        (doğru başına 2).
      </p>
    </>
  )

  return (
    <Pencere baslik={kullanici ? 'Hesabım' : 'Fakülteler Yarışıyor 🏆'} kapat={kapat} sayfa={sayfa}>
      {hata && <p className="hata">{hata}</p>}
      {kullanici ? (
        <nav className="sekmeler" aria-label="Hesabım bölümleri">
          {[
            ['hesap', 'Hesap'],
            ['bildirimler', 'Bildirimlerim'],
            ['lig', 'Fakülte ligi'],
          ].map(([k, ad]) => (
            <button key={k} aria-pressed={sekme === k} onClick={() => setSekme(k)}>
              {ad}
            </button>
          ))}
        </nav>
      ) : (
        <button className="birincil" onClick={girisAc}>
          Puan toplamak için giriş yap
        </button>
      )}
      {kullanici && sekme === 'hesap' && hesap}
      {kullanici && sekme === 'bildirimler' && bildirimListesi}
      {(!kullanici || sekme === 'lig') && (
        <>
          <h3>Fakülte ligi (bu ay)</h3>
          {ligListesi}
        </>
      )}
    </Pencere>
  )
}
