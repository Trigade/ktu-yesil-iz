// Sunucuyla konuşan tek yer. Oturum token'ı tarayıcıda saklanır.
const ANAHTAR = 'yesiliz_token'
let token = null
try {
  token = localStorage.getItem(ANAHTAR)
} catch {
  // gizli pencere vb.: oturum bu sekmeyle sınırlı kalır
}

export const girisVar = () => !!token

export function tokenAyarla(t) {
  token = t
  try {
    if (t) localStorage.setItem(ANAHTAR, t)
    else localStorage.removeItem(ANAHTAR)
  } catch {
    // yok say
  }
}

// Hata mesajı sunucudan gelir (Türkçe); ağ hatasında genel mesaj
export async function api(yol, { method = 'GET', body, form } = {}) {
  const headers = {}
  if (token) headers.authorization = `Bearer ${token}`
  if (body) headers['content-type'] = 'application/json'
  let r
  try {
    r = await fetch(yol, { method, headers, body: form ?? (body && JSON.stringify(body)) })
  } catch {
    throw new Error('Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.')
  }
  if (r.status === 401 && token) tokenAyarla(null)
  const veri = r.headers.get('content-type')?.includes('json') ? await r.json() : await r.blob()
  if (!r.ok) throw Object.assign(new Error(veri.message || 'Bir hata oluştu, tekrar deneyin.'), { status: r.status, bekle: veri.bekle })
  return veri
}
