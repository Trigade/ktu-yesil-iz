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

// --- Faz 3: puanlar ---
// Puan değerleri: QR 5, onaylı bildirim 10, bilgi yarışmasında doğru cevap başına 2.

// Onaylanan bildirim sahibine bir kez puan
onRecordAfterUpdateSuccess((e) => {
  if (e.record.get("durum") !== "onaylandi" || e.record.original().get("durum") === "onaylandi") return e.next();
  const var_ = e.app.findRecordsByFilter("puanlar", "bildirim = {:b}", "", 1, 0, { b: e.record.id });
  if (var_.length === 0) {
    const p = new Record(e.app.findCollectionByNameOrId("puanlar"));
    p.load({ kullanici: e.record.get("kullanici"), tur: "bildirim", puan: 10, bildirim: e.record.id, kutu: e.record.get("kutu") });
    e.app.save(p);
  }
  e.next();
}, "bildirimler");

// QR check-in: kutuya ≤50 m, aynı kutudan günde 1, kişi başı günde en çok 3 kutu.
// Konum yalnızca bu kontrolde kullanılır, hiçbir yere kaydedilmez.
routerAdd("POST", "/api/yesiliz/qr", (e) => {
  const { kod, lat, lon, dogruluk } = e.requestInfo().body;
  if (typeof kod !== "string" || typeof lat !== "number" || typeof lon !== "number") throw new BadRequestError("Eksik bilgi.");
  if (!(dogruluk <= 100)) throw new BadRequestError("Konum hassasiyeti düşük, açık alanda tekrar deneyin.");

  let kutu;
  try {
    kutu = $app.findFirstRecordByFilter("kutular", "qr = {:k} && pasif = false", { k: kod });
  } catch {
    throw new NotFoundError("Bu QR kodu tanınmadı.");
  }

  const rad = (d) => (d * Math.PI) / 180;
  const k = kutu.get("konum");
  const h = Math.sin(rad(k.lat - lat) / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(k.lat)) * Math.sin(rad(k.lon - lon) / 2) ** 2;
  const m = 2 * 6371000 * Math.asin(Math.sqrt(h));
  if (m > 50) throw new BadRequestError(`Kutuya yeterince yakın değilsiniz (~${Math.round(m)} m). Kutunun yanında tekrar deneyin.`);

  // Türkiye günü (UTC+3) başlangıcı
  const tr = new Date(Date.now() + 3 * 3600 * 1000);
  tr.setUTCHours(0, 0, 0, 0);
  const gunBasi = new Date(tr.getTime() - 3 * 3600 * 1000).toISOString().replace("T", " ");

  let bugun = 0;
  // transaction: aynı anda gelen isteklerle sınır aşılmasın (yazmalar sıralı çalışır)
  $app.runInTransaction((tx) => {
    const kayitlar = tx.findRecordsByFilter("puanlar", 'kullanici = {:u} && tur = "qr" && created >= {:t}', "", 10, 0, { u: e.auth.id, t: gunBasi });
    if (kayitlar.some((r) => r.get("kutu") === kutu.id)) throw new BadRequestError("Bu kutudan bugün zaten puan aldınız.");
    if (kayitlar.length >= 3) throw new TooManyRequestsError("Bugünkü QR puanı sınırına ulaştınız (3 kutu).");
    const p = new Record(tx.findCollectionByNameOrId("puanlar"));
    p.load({ kullanici: e.auth.id, tur: "qr", puan: 5, kutu: kutu.id });
    tx.save(p);
    bugun = kayitlar.length + 1;
  });
  return e.json(200, { puan: 5, kutu: kutu.get("ad"), bugun });
}, $apis.requireAuth("users"));

// Haftalık bilgi yarışması: doğrulanmış rehber kayıtlarından 5 soru, haftada bir puan
routerAdd("GET", "/api/yesiliz/quiz", (e) => {
  const sorular = $app.findRecordsByFilter("rehber", "dogrulandi = true", "@random", 5, 0);
  return e.json(200, sorular.map((r) => ({ id: r.id, ad: r.get("ad") })));
}, $apis.requireAuth("users"));

routerAdd("POST", "/api/yesiliz/quiz", (e) => {
  const cevaplar = e.requestInfo().body.cevaplar || {};
  const idler = Object.keys(cevaplar);
  // rehberde 5'ten az doğrulanmış kayıt varsa hepsi sorulur
  const soruSayisi = Math.min(5, $app.countRecords("rehber", $dbx.hashExp({ dogrulandi: true })));
  const sorular = $app.findRecordsByIds("rehber", idler).filter((r) => r.get("dogrulandi"));
  if (soruSayisi === 0 || idler.length !== soruSayisi || sorular.length !== soruSayisi)
    throw new BadRequestError("Sorular geçersiz, yarışmayı yeniden başlatın.");

  const dogrular = {};
  let dogru = 0;
  for (const r of sorular) {
    dogrular[r.id] = r.get("kutu");
    if (cevaplar[r.id] === r.get("kutu")) dogru++;
  }

  // Türkiye haftası (pazartesi) başlangıcı
  const tr = new Date(Date.now() + 3 * 3600 * 1000);
  tr.setUTCHours(0, 0, 0, 0);
  tr.setUTCDate(tr.getUTCDate() - ((tr.getUTCDay() + 6) % 7));
  const haftaBasi = new Date(tr.getTime() - 3 * 3600 * 1000).toISOString().replace("T", " ");

  let puan = 0;
  let tekrar = false;
  $app.runInTransaction((tx) => {
    const once = tx.findRecordsByFilter("puanlar", 'kullanici = {:u} && tur = "bilgi" && created >= {:t}', "", 1, 0, { u: e.auth.id, t: haftaBasi });
    tekrar = once.length > 0;
    if (tekrar) return; // bu hafta puan alınmış; cevaplar yine gösterilir
    puan = dogru * 2;
    const p = new Record(tx.findCollectionByNameOrId("puanlar"));
    p.load({ kullanici: e.auth.id, tur: "bilgi", puan });
    tx.save(p);
  });
  return e.json(200, { dogru, puan, dogrular, tekrar });
}, $apis.requireAuth("users"));

// Görevli etiket sayfası: kutuların gizli QR kodları
routerAdd("GET", "/api/yesiliz/qr-etiketleri", (e) => {
  if (e.auth.get("rol") !== "gorevli") throw new ForbiddenError("Yalnızca görevliler.");
  const kutular = $app.findRecordsByFilter("kutular", "pasif = false", "ad", 0, 0);
  return e.json(200, kutular.map((k) => ({ id: k.id, ad: k.get("ad"), qr: k.get("qr") })));
}, $apis.requireAuth("users"));
