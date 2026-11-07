// Kullanıcıya gösterilecek Türkçe mesajlı hata; diğer hatalar genel mesajla 500 döner
export class Hata extends Error {
  // ek: yanıta eklenecek alanlar (örn. { bekle: saniye })
  constructor(status, message, ek) {
    super(message)
    this.status = status
    this.ek = ek
  }
}
