/// <reference path="../pb_data/types.d.ts" />

// Not: PocketBase hook'ları dış kapsamdaki değişkenlere erişemez, her şey handler içinde.

// SMTP ayarlanmamışsa (yerel geliştirme) e-postayı göndermek yerine konsola yaz.
onMailerSend((e) => {
  if (e.app.settings().smtp.enabled) return e.next();
  const metin = (e.message.text || e.message.html).replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
  console.log(`[mail] ${e.message.to.map((t) => t.address).join(", ")} | ${e.message.subject} | ${metin.trim()}`);
});

// Spam sınırı: kişi başı günde 10 bildirim; aynı kutu+tür için bekleyen bildirim varsa tekrar alma.
onRecordCreateRequest((e) => {
  const kullanici = e.record.get("kullanici");
  const gun = new Date(Date.now() - 24 * 3600 * 1000).toISOString().replace("T", " ");
  const bugun = e.app.findRecordsByFilter("bildirimler", "kullanici = {:k} && created >= {:t}", "", 10, 0, { k: kullanici, t: gun });
  if (bugun.length >= 10) throw new TooManyRequestsError("Günlük bildirim sınırına ulaştınız.");

  const bekleyen = e.app.findRecordsByFilter("bildirimler", 'kutu = {:kutu} && tur = {:tur} && durum = ""', "", 1, 0, {
    kutu: e.record.get("kutu"),
    tur: e.record.get("tur"),
  });
  if (bekleyen.length > 0) throw new BadRequestError("Bu kutu için aynı konuda bekleyen bir bildirim zaten var.");

  e.next();
}, "bildirimler");

// Bildirim fotoğraflarını 30 gün sonra sil (bildirimin kendisi kalır).
cronAdd("bildirim_foto_temizle", "0 3 * * *", () => {
  const sinir = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString().replace("T", " ");
  const eski = $app.findRecordsByFilter("bildirimler", 'foto != "" && created < {:t}', "", 500, 0, { t: sinir });
  for (const r of eski) {
    r.set("foto", []);
    $app.save(r);
  }
});
