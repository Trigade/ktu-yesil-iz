import PocketBase from 'pocketbase'

// Aynı origin: geliştirmede Vite proxy'si, yayında PocketBase'in kendisi
export const pb = new PocketBase('/')

// Hook'ların Türkçe mesajlarını göster, PocketBase'in genel İngilizce mesajlarını değil
export function hataMesaji(err, varsayilan) {
  const m = err?.response?.message
  return m && !m.startsWith('Failed') && !m.startsWith('The requested') ? m : varsayilan
}
