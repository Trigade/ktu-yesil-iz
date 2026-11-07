import { useState } from 'react'
import { api, tokenAyarla } from './api.js'
import Pencere from './Pencere.jsx'

// TASLAK: üniversitenin KVKK/hukuk birimi onaylamadan yayına alınmamalı.
const AYDINLATMA = `KTÜ Yeşil İz uygulaması, kutu bildirimi ve puan sistemi için yalnızca KTÜ e-posta adresinizi, gönderdiğiniz bildirimleri (kutu, sorun türü, açıklama, isteğe bağlı fotoğraf) ve onay tarihinizi işler. Şifreniz geri çevrilemez biçimde (özet olarak) saklanır. Kazandığınız puanlar kaynağı ve tarihiyle kaydedilir. Fakültenizi seçerseniz fakülte ligi için fakülteniz de işlenir; ligde yalnızca fakülte toplamları gösterilir. "En yakın kutu" için konumunuz sunucuya gönderilmez. Kutu QR kodu okuttuğunuzda konumunuz yalnızca kutuya yakınlığınızı o an doğrulamak için sunucuya gönderilir ve kaydedilmez. Bildirim fotoğrafları 30 gün sonra otomatik silinir. Verileriniz yalnızca kampüs atık yönetimi amacıyla kullanılır, üçüncü kişilerle paylaşılmaz ve barındırma hizmeti sağlayıcısının (Hostinger, [SUNUCU ÜLKESİ]) sunucularında saklanır. Hesabınızı ve tüm verilerinizi "Puanlar" ekranından istediğiniz zaman silebilirsiniz.`

// Aşamalar: giris (e-posta + şifre) → kayıt/unuttum: eposta → kod → sifre
export default function Giris({ kapat, tamam }) {
  const [asama, setAsama] = useState('giris')
  const [yeni, setYeni] = useState(true) // kayıt mı, şifre yenileme mi
  const [eposta, setEposta] = useState('')
  const [sifre, setSifre] = useState('')
  const [sifre2, setSifre2] = useState('')
  const [onay, setOnay] = useState(false)
  const [metinAcik, setMetinAcik] = useState(false)
  const [kod, setKod] = useState('')
  const [hata, setHata] = useState('')
  const [bekle, setBekle] = useState(false)

  const git = (a) => {
    setHata('')
    setAsama(a)
  }

  async function gonder(e, is) {
    e.preventDefault()
    setHata('')
    setBekle(true)
    try {
      await is()
    } catch (err) {
      setHata(err.message)
      if (asama === 'sifre' && /Kod/.test(err.message)) setAsama('kod')
    } finally {
      setBekle(false)
    }
  }

  const oturum = (r) => {
    tokenAyarla(r.token)
    tamam(r.kullanici)
  }

  const epostaAlani = (
    <label>
      KTÜ e-posta adresiniz
      <input
        type="email"
        required
        autoComplete="username"
        value={eposta}
        onChange={(e) => setEposta(e.target.value)}
        placeholder="ad.soyad@ogr.ktu.edu.tr"
      />
    </label>
  )
  const hataYaz = hata && <p className="hata">{hata}</p>

  const ekran = {
    giris: (
      <form onSubmit={(e) => gonder(e, async () => oturum(await api('/api/giris/sifre', { method: 'POST', body: { email: eposta, sifre } })))}>
        {epostaAlani}
        <label>
          Şifre
          <input type="password" required autoComplete="current-password" value={sifre} onChange={(e) => setSifre(e.target.value)} />
        </label>
        {hataYaz}
        <button className="birincil" disabled={bekle}>
          {bekle ? 'Kontrol ediliyor…' : 'Giriş yap'}
        </button>
        <button type="button" className="link" onClick={() => (setYeni(true), git('eposta'))}>
          İlk kez mi giriyorsunuz? Kayıt olun
        </button>
        <button type="button" className="link" onClick={() => (setYeni(false), git('eposta'))}>
          Şifremi unuttum
        </button>
      </form>
    ),
    eposta: (
      <form
        onSubmit={(e) =>
          gonder(e, async () => {
            await api('/api/giris/kod', { method: 'POST', body: { email: eposta, kvkk: onay } })
            setKod('')
            setAsama('kod')
          })
        }
      >
        <p>{yeni ? 'E-posta adresinize bir doğrulama kodu göndereceğiz.' : 'Şifrenizi yenilemek için e-posta adresinize bir kod göndereceğiz.'}</p>
        {epostaAlani}
        {yeni && (
          <>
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
          </>
        )}
        {hataYaz}
        <button className="birincil" disabled={(yeni && !onay) || bekle}>
          {bekle ? 'Gönderiliyor…' : 'Doğrulama kodu gönder'}
        </button>
        <button type="button" className="link" onClick={() => git('giris')}>
          Şifreyle giriş yap
        </button>
      </form>
    ),
    kod: (
      <form onSubmit={(e) => (e.preventDefault(), git('sifre'))}>
        <p>
          <strong>{eposta}</strong> adresine gelen 6 haneli kodu girin. Gelmediyse gereksiz (spam) klasörüne bakın.
        </p>
        <label>
          Doğrulama kodu
          <input
            required
            inputMode="numeric"
            pattern="\d{6}"
            autoComplete="one-time-code"
            value={kod}
            onChange={(e) => setKod(e.target.value.trim())}
          />
        </label>
        {hataYaz}
        <button className="birincil">Devam</button>
        <button type="button" className="link" onClick={() => git('eposta')}>
          Kodu yeniden gönder / farklı e-posta
        </button>
      </form>
    ),
    sifre: (
      <form
        onSubmit={(e) =>
          gonder(e, async () => {
            if (sifre !== sifre2) throw new Error('Şifreler aynı değil.')
            oturum(await api('/api/giris/dogrula', { method: 'POST', body: { email: eposta, kod, sifre } }))
          })
        }
      >
        <p>{yeni ? 'Hesabınız için bir şifre oluşturun. Sonraki girişlerinizde bu şifreyi kullanacaksınız.' : 'Yeni şifrenizi belirleyin.'}</p>
        <input type="email" hidden readOnly autoComplete="username" value={eposta} />
        <label>
          Şifre (en az 8 karakter)
          <input type="password" required minLength={8} autoComplete="new-password" value={sifre} onChange={(e) => setSifre(e.target.value)} />
        </label>
        <label>
          Şifre (tekrar)
          <input type="password" required minLength={8} autoComplete="new-password" value={sifre2} onChange={(e) => setSifre2(e.target.value)} />
        </label>
        {hataYaz}
        <button className="birincil" disabled={bekle}>
          {bekle ? 'Kaydediliyor…' : yeni ? 'Hesabı oluştur' : 'Şifreyi kaydet'}
        </button>
      </form>
    ),
  }

  return (
    <Pencere baslik={asama === 'giris' ? 'Giriş yap' : yeni ? 'Kayıt ol' : 'Şifremi unuttum'} kapat={kapat}>
      {ekran[asama]}
    </Pencere>
  )
}
