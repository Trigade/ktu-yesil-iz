import { useState } from 'react'
import { pb } from './pb.js'
import Pencere from './Pencere.jsx'

// TASLAK: üniversitenin KVKK/hukuk birimi onaylamadan yayına alınmamalı.
const AYDINLATMA = `KTÜ Yeşil İz uygulaması, kutu bildirimi ve puan sistemi için yalnızca KTÜ e-posta adresinizi, gönderdiğiniz bildirimleri (kutu, sorun türü, açıklama, isteğe bağlı fotoğraf) ve onay tarihinizi işler. Kazandığınız puanlar kaynağı ve tarihiyle kaydedilir. Fakültenizi seçerseniz fakülte ligi için fakülteniz de işlenir; ligde yalnızca fakülte toplamları gösterilir. "En yakın kutu" için konumunuz sunucuya gönderilmez. Kutu QR kodu okuttuğunuzda konumunuz yalnızca kutuya yakınlığınızı o an doğrulamak için sunucuya gönderilir ve kaydedilmez. Bildirim fotoğrafları 30 gün sonra otomatik silinir. Verileriniz yalnızca kampüs atık yönetimi amacıyla kullanılır ve üçüncü kişilerle paylaşılmaz. Hesabınızın ve verilerinizin silinmesini proje ekibinden talep edebilirsiniz.`

export default function Giris({ kapat, tamam }) {
  const [eposta, setEposta] = useState('')
  const [onay, setOnay] = useState(false)
  const [metinAcik, setMetinAcik] = useState(false)
  const [otpId, setOtpId] = useState(null)
  const [kod, setKod] = useState('')
  const [hata, setHata] = useState('')
  const [bekle, setBekle] = useState(false)

  async function kodGonder(e) {
    e.preventDefault()
    setHata('')
    setBekle(true)
    const email = eposta.trim().toLocaleLowerCase('tr')
    try {
      // Şifre kullanılmıyor (giriş e-posta koduyla), ama PocketBase kayıtta istiyor.
      const sifre = crypto.randomUUID()
      await pb
        .collection('users')
        .create({ email, password: sifre, passwordConfirm: sifre, kvkk_onay: new Date().toISOString() })
        .catch((err) => {
          if (err.response?.data?.email?.code !== 'validation_not_unique') throw err
        })
      const res = await pb.collection('users').requestOTP(email)
      setOtpId(res.otpId)
    } catch (err) {
      setHata(
        err.response?.data?.email?.code === 'validation_email_domain_not_allowed'
          ? 'Yalnızca @ogr.ktu.edu.tr veya @ktu.edu.tr adresleriyle giriş yapılabilir.'
          : 'Kod gönderilemedi, tekrar deneyin.',
      )
    } finally {
      setBekle(false)
    }
  }

  async function girisYap(e) {
    e.preventDefault()
    setHata('')
    setBekle(true)
    try {
      await pb.collection('users').authWithOTP(otpId, kod.trim())
      tamam()
    } catch {
      setHata('Kod hatalı veya süresi dolmuş.')
    } finally {
      setBekle(false)
    }
  }

  return (
    <Pencere baslik="Giriş yap" kapat={kapat}>
      {!otpId ? (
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
          <button type="button" className="link" onClick={() => setOtpId(null)}>
            Farklı e-posta kullan
          </button>
        </form>
      )}
    </Pencere>
  )
}
