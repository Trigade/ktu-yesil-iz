import { useEffect, useState } from 'react'
import { api, tokenAyarla } from './api.js'
import Pencere from './Pencere.jsx'

// TASLAK: üniversitenin KVKK/hukuk birimi onaylamadan yayına alınmamalı.
const AYDINLATMA = `KTÜ Yeşil İz uygulaması, kutu bildirimi ve puan sistemi için yalnızca e-posta adresinizi, gönderdiğiniz bildirimleri (kutu, sorun türü, açıklama, isteğe bağlı fotoğraf) ve onay tarihinizi işler. Şifreniz geri çevrilemez biçimde (özet olarak) saklanır. Kazandığınız puanlar kaynağı ve tarihiyle kaydedilir. QR okuttuğunuzda isteğe bağlı olarak seçtiğiniz atık türleri ve adetleri Eko Sayaç için kaydedilir. Fakültenizi seçerseniz fakülte ligi için fakülteniz de işlenir; ligde yalnızca fakülte toplamları gösterilir. "En yakın kutu" için konumunuz sunucuya gönderilmez. "Yürüyüş rotası" istediğinizde rotanın hesaplanması için konumunuz ve kutunun konumu OpenStreetMap Almanya (FOSSGIS e.V.) yönlendirme servisine gönderilir; bu bilgi bizim sunucumuza kaydedilmez. Atık Rehberi'nde fotoğrafla sorduğunuzda fotoğraf cihazınızda incelenir ve gönderilmez. Yalnızca o ekranda fotoğrafın yapay zekâ servisine gönderileceği yazıyorsa fotoğraf, atığı tanıması için Anthropic'e (ABD) gönderilir ve sağlayıcı tarafından en az 30 gün saklanabilir; bizim sunucumuza kaydedilmez, yalnızca günlük kullanım sayınız tutulur. Kutu QR kodu okuttuğunuzda konumunuz yalnızca kutuya yakınlığınızı o an doğrulamak için sunucuya gönderilir ve kaydedilmez. Bildirim fotoğrafları 30 gün sonra otomatik silinir. Verileriniz yalnızca kampüs atık yönetimi amacıyla kullanılır, üçüncü kişilerle paylaşılmaz ve barındırma hizmeti sağlayıcısının (Hostinger, [SUNUCU ÜLKESİ]) sunucularında saklanır. Hesabınızı ve tüm verilerinizi "Puanlar" ekranından istediğiniz zaman silebilirsiniz.`

// Önce öğrenci/personel seçilir (hesap sistemi aynı, yalnızca yönlendirme farklı).
// Aşamalar: giris (e-posta + şifre) → kayıt/unuttum: eposta → kod → sifre
export default function Giris({ kapat, tamam }) {
  const [kim, setKim] = useState(null) // ogrenci | personel
  const [asama, setAsama] = useState('giris')
  const [yeni, setYeni] = useState(true) // kayıt mı, şifre yenileme mi
  const [eposta, setEposta] = useState('')
  const [sifre, setSifre] = useState('')
  const [sifre2, setSifre2] = useState('')
  const [onay, setOnay] = useState(false)
  const [metinAcik, setMetinAcik] = useState(false)
  const [kod, setKod] = useState('')
  const [hata, setHata] = useState('')
  const [bilgi, setBilgi] = useState('')
  const [bekle, setBekle] = useState(false)
  // tekrar kod gönderme: sunucunun söylediği saniye kadar kilitli (1, 2, 3, 5, 8… dk)
  const [tekrarZamani, setTekrarZamani] = useState(0)
  const [simdi, setSimdi] = useState(() => Date.now())
  const kalan = Math.max(0, Math.ceil((tekrarZamani - simdi) / 1000))

  useEffect(() => {
    if (!kalan) return
    const t = setInterval(() => setSimdi(Date.now()), 1000)
    return () => clearInterval(t)
  }, [kalan])

  const git = (a) => {
    setHata('')
    setAsama(a)
  }

  async function gonder(e, is) {
    e.preventDefault()
    setHata('')
    setBilgi('')
    setBekle(true)
    try {
      await is()
    } catch (err) {
      setHata(err.message)
      if (asama === 'sifre' && /Kod/.test(err.message)) setAsama('kod')
      // kod zaten gönderilmiş ve bekleme sürüyorsa kod ekranına geç: önceki kod hâlâ geçerli olabilir
      if (err.bekle) {
        bekleAyarla(err.bekle)
        setAsama('kod')
      }
    } finally {
      setBekle(false)
    }
  }

  const bekleAyarla = (sn) => {
    setSimdi(Date.now())
    setTekrarZamani(Date.now() + sn * 1000)
  }
  const kodIste = async () => {
    const r = await api('/api/giris/kod', { method: 'POST', body: { email: eposta, kvkk: onay } })
    bekleAyarla(r.bekle)
  }

  const oturum = (r) => {
    tokenAyarla(r.token)
    tamam(r.kullanici)
  }

  const epostaAlani = (
    <label>
      E-posta adresiniz
      <input
        type="email"
        required
        autoComplete="username"
        value={eposta}
        onChange={(e) => setEposta(e.target.value)}
        placeholder={kim === 'personel' ? 'ornek@ktu.edu.tr' : 'ornek@ogr.ktu.edu.tr'}
      />
    </label>
  )
  const hataYaz = (hata && <p className="hata">{hata}</p>) || (bilgi && <p className="kaynak">{bilgi}</p>)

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
        <button type="button" className="link" onClick={() => (setHata(''), setKim(null))}>
          {kim === 'personel' ? 'Öğrenci misiniz? Öğrenci girişi' : 'Personel misiniz? Personel girişi'}
        </button>
      </form>
    ),
    eposta: (
      <form
        onSubmit={(e) =>
          gonder(e, async () => {
            await kodIste()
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
        <button
          type="button"
          className="link"
          disabled={kalan > 0 || bekle}
          onClick={(e) => gonder(e, async () => (await kodIste(), setBilgi('Yeni kod gönderildi. En son gelen kodu girin.')))}
        >
          {kalan > 0 ? `Kod gelmedi mi? ${Math.floor(kalan / 60)}:${String(kalan % 60).padStart(2, '0')} sonra tekrar gönderebilirsiniz` : 'Kod gelmedi mi? Tekrar gönder'}
        </button>
        <button type="button" className="link" onClick={() => git('eposta')}>
          Farklı e-posta kullan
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

  if (!kim)
    return (
      <Pencere baslik="Giriş yap" kapat={kapat}>
        <p className="kaynak">Hesabınız yoksa seçtiğiniz girişte "Kayıt olun" ile oluşturabilirsiniz.</p>
        <button className="birincil" onClick={() => setKim('ogrenci')}>
          Öğrenci girişi
        </button>
        <button className="ikincil tam" onClick={() => setKim('personel')}>
          Personel girişi
        </button>
        <p className="kaynak">Personel girişi akademik ve idari personel, kutu görevlileri ve yöneticiler içindir.</p>
      </Pencere>
    )

  const tur = kim === 'personel' ? 'Personel' : 'Öğrenci'
  return (
    <Pencere baslik={asama === 'giris' ? `${tur} girişi` : yeni ? `${tur} kaydı` : 'Şifremi unuttum'} kapat={kapat}>
      {ekran[asama]}
    </Pencere>
  )
}
