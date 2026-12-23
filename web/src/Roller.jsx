import { useEffect, useState } from 'react'
import { api } from './api.js'
import Pencere from './Pencere.jsx'
import { ROLLER } from './lib.js'

const VERILEBILIR = ['editor', 'gorevli', 'ogrenci']

// Yalnızca yönetici açar; yönetici rolü burada verilemez (Hostinger → YONETICILER)
export default function Roller({ kapat }) {
  const [veri, setVeri] = useState({ kullanicilar: [], kayitlar: [] })
  const [form, setForm] = useState({ email: '', rol: 'editor' })
  const [hata, setHata] = useState('')
  const [yenile, setYenile] = useState(0)

  useEffect(() => {
    api('/api/yonetim/roller')
      .then(setVeri)
      .catch(() => setHata('Roller yüklenemedi.'))
  }, [yenile])

  async function rolVer(email, rol) {
    try {
      await api('/api/yonetim/roller', { method: 'PUT', body: { email, rol } })
      setHata('')
      setForm((f) => ({ ...f, email: '' }))
      setYenile((n) => n + 1)
    } catch (err) {
      setHata(err.message)
    }
  }

  return (
    <Pencere baslik="Roller" kapat={kapat}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          rolVer(form.email.trim(), form.rol)
        }}
      >
        <label>
          E-posta (kişi uygulamaya en az bir kez giriş yapmış olmalı)
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>
          Rol
          <select value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}>
            {VERILEBILIR.map((r) => (
              <option key={r} value={r}>
                {ROLLER[r]}
              </option>
            ))}
          </select>
        </label>
        <button className="birincil">Rolü ver</button>
      </form>
      {hata && <p className="hata">{hata}</p>}

      <h3>Yetkili kişiler</h3>
      <p className="kaynak">Rehber editörü yalnızca rehberi düzenler; görevli bildirimleri onaylar, kutuları ve QR etiketlerini yönetir.</p>
      <ul className="yonetim-liste">
        {veri.kullanicilar.map((k) => (
          <li key={k.email}>
            <strong>{k.email}</strong>
            {k.sabit ? (
              <span className="kaynak">{ROLLER[k.rol]} (sabit, Hostinger'dan değişir)</span>
            ) : (
              <select aria-label={`${k.email} rolü`} value={k.rol} onChange={(e) => rolVer(k.email, e.target.value)}>
                {VERILEBILIR.map((r) => (
                  <option key={r} value={r}>
                    {r === 'ogrenci' ? 'Yetkiyi kaldır (öğrenci)' : ROLLER[r]}
                  </option>
                ))}
              </select>
            )}
          </li>
        ))}
      </ul>

      {veri.kayitlar.length > 0 && (
        <>
          <h3>Son değişiklikler</h3>
          <ul className="yonetim-liste">
            {veri.kayitlar.map((r, i) => (
              <li key={i}>
                <span>
                  {r.hedef}: {ROLLER[r.eski]} → {ROLLER[r.yeni]}
                </span>
                <span className="kaynak">
                  {r.veren || 'silinmiş hesap'} · {new Date(r.created).toLocaleString('tr')}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Pencere>
  )
}
