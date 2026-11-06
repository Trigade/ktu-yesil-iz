import { useState } from 'react'
import { api, tokenAyarla } from './api.js'
import Pencere from './Pencere.jsx'

// TASLAK: üniversitenin KVKK/hukuk birimi onaylamadan yayına alınmamalı.
const AYDINLATMA = `KTÜ Yeşil İz uygulaması, kutu bildirimi ve puan sistemi için yalnızca KTÜ e-posta adresinizi, gönderdiğiniz bildirimleri (kutu, sorun türü, açıklama, isteğe bağlı fotoğraf) ve onay tarihinizi işler. Kazandığınız puanlar kaynağı ve tarihiyle kaydedilir. Fakültenizi seçerseniz fakülte ligi için fakülteniz de işlenir; ligde yalnızca fakülte toplamları gösterilir. "En yakın kutu" için konumunuz sunucuya gönderilmez. Kutu QR kodu okuttuğunuzda konumunuz yalnızca kutuya yakınlığınızı o an doğrulamak için sunucuya gönderilir ve kaydedilmez. Bildirim fotoğrafları 30 gün sonra otomatik silinir. Verileriniz yalnızca kampüs atık yönetimi amacıyla kullanılır, üçüncü kişilerle paylaşılmaz ve barındırma hizmeti sağlayıcısının (Hostinger, [SUNUCU ÜLKESİ]) sunucularında saklanır. Hesabınızı ve tüm verilerinizi "Puanlar" ekranından istediğiniz zaman silebilirsiniz.`

export default function Giris({ kapat, tamam }) {
  const [eposta, setEposta] = useState('')
  const [onay, setOnay] = useState(false)
  const [metinAcik, setMetinAcik] = useState(false)
  const [kodGitti, setKodGitti] = useState(false)
  const [kod, setKod] = useState('')
  const [hata, setHata] = useState('')
  const [bekle, setBekle] = useState(false)

  async function kodGonder(e) {
    e.preventDefault()
    setHata('')
    setBekle(true)
    try {
      await api('/api/giris/kod', { method: 'POST', body: { email: eposta, kvkk: onay } })
      setKodGitti(true)
    } catch (err) {
      setHata(err.message)
    } finally {
      setBekle(false)
    }
  }

  async function girisYap(e) {
    e.preventDefault()
    setHata('')
    setBekle(true)
    try {
      const r = await api('/api/giris/dogrula', { method: 'POST', body: { email: eposta, kod } })
      tokenAyarla(r.token)
      tamam(r.kullanici)
    } catch (err) {
      setHata(err.message)
    } finally {
      setBekle(false)
    }
  }

  return (
    <Pencere baslik="Giriş yap" kapat={kapat}>
      {!kodGitti ? (
        <form onSubmit={kodGonder}>
          <label>
            KTÜ e-posta adresiniz
            <input
              type="email"
              required
              autoComplete="email"
              value={eposta}
              onChange={(e) => setEposta(e.target.value)}
              placeholder="ad.soyad@ogr.ktu.edu.tr"
            />
          </label>
          <label className="onay">
            <input
              type="checkbox"
              checked={onay}
              onChange={(e) => setOnay(e.target.checked)}
              aria-label="Aydınlatma metnini okudum, kabul ediyorum"
            />
            <span>
              <button type="button" className="link" onClick={() => setMetinAcik(!metinAcik)}>
                Aydınlatma metnini
              </button>{' '}
              okudum, kabul ediyorum.
            </span>
          </label>
          {metinAcik && <p className="kaynak">{AYDINLATMA}</p>}
          {hata && <p className="hata">{hata}</p>}
          <button className="birincil" disabled={!onay || bekle}>
            {bekle ? 'Gönderiliyor…' : 'Giriş kodu gönder'}
          </button>
        </form>
      ) : (
        <form onSubmit={girisYap}>
          <p>
            <strong>{eposta}</strong> adresine gelen kodu girin. Gelmediyse gereksiz (spam) klasörüne bakın.
          </p>
          <label>
            Giriş kodu
            <input
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              value={kod}
              onChange={(e) => setKod(e.target.value)}
            />
          </label>
          {hata && <p className="hata">{hata}</p>}
          <button className="birincil" disabled={bekle}>
            {bekle ? 'Kontrol ediliyor…' : 'Giriş yap'}
          </button>
          <button type="button" className="link" onClick={() => setKodGitti(false)}>
            Farklı e-posta kullan
          </button>
        </form>
      )}
    </Pencere>
  )
}
