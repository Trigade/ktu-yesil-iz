// Kullanıcıya gösterilecek Türkçe mesajlı hata; diğer hatalar genel mesajla 500 döner
export class Hata extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}
