/// <reference path="../pb_data/types.d.ts" />

migrate((app) => {
  // Giriş: yalnızca KTÜ e-postası, şifresiz (e-postaya gelen tek kullanımlık kod)
  const users = app.findCollectionByNameOrId("users");
  users.fields.getByName("email").onlyDomains = ["ogr.ktu.edu.tr", "ktu.edu.tr"];
  users.fields.add(new SelectField({ name: "rol", values: ["gorevli"], maxSelect: 1 }));
  users.fields.add(new DateField({ name: "kvkk_onay" }));
  users.otp.enabled = true;
  users.otp.emailTemplate.subject = "{APP_NAME} giriş kodu";
  users.otp.emailTemplate.body =
    "<p>Merhaba,</p><p>Giriş kodunuz: <strong>{OTP}</strong></p><p>Kod 3 dakika geçerlidir. Bu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz.</p>";
  users.passwordAuth.enabled = false;
  // rol yalnızca yönetim panelinden verilir
  // kayıtta KVKK onayı zorunlu; alan düzeyinde required olsaydı eski kayıtların her güncellemesi bozulurdu
  users.createRule = "@request.body.rol:isset = false && @request.body.kvkk_onay != \"\"";
  users.updateRule = "id = @request.auth.id && @request.body.rol:isset = false";
  app.save(users);

  const ayarlar = app.settings();
  ayarlar.meta.appName = "KTÜ Yeşil İz";
  app.save(ayarlar);

  const kutular = app.findCollectionByNameOrId("kutular");
  const bildirimler = new Collection({
    type: "base",
    name: "bildirimler",
    listRule: 'kullanici = @request.auth.id || @request.auth.rol = "gorevli"',
    viewRule: 'kullanici = @request.auth.id || @request.auth.rol = "gorevli"',
    createRule:
      '@request.auth.collectionName = "users" && @request.body.kullanici = @request.auth.id && @request.body.durum:isset = false',
    // görevli yalnızca durumu değiştirebilir
    updateRule:
      '@request.auth.rol = "gorevli" && @request.body.kutu:isset = false && @request.body.kullanici:isset = false && @request.body.tur:isset = false && @request.body.aciklama:isset = false && @request.body.foto:isset = false',
    deleteRule: null,
    fields: [
      { name: "kutu", type: "relation", collectionId: kutular.id, maxSelect: 1, required: true, cascadeDelete: true },
      // kullanıcı silinince bildirimleri de silinsin (KVKK: silme hakkı)
      { name: "kullanici", type: "relation", collectionId: users.id, maxSelect: 1, required: true, cascadeDelete: true },
      { name: "tur", type: "select", values: ["dolu", "hasarli", "etiket", "diger"], maxSelect: 1, required: true },
      { name: "aciklama", type: "text", max: 300 },
      // protected: fotoğrafta kişiler görünebilir, yalnızca token ile erişilir
      { name: "foto", type: "file", maxSelect: 1, maxSize: 5242880, mimeTypes: ["image/jpeg", "image/png", "image/webp"], protected: true },
      // boş = bekliyor
      { name: "durum", type: "select", values: ["onaylandi", "reddedildi"], maxSelect: 1 },
      { name: "created", type: "autodate", onCreate: true, onUpdate: false },
      { name: "updated", type: "autodate", onCreate: true, onUpdate: true },
    ],
  });
  app.save(bildirimler);
}, (app) => {
  app.delete(app.findCollectionByNameOrId("bildirimler"));
  const users = app.findCollectionByNameOrId("users");
  users.fields.removeByName("rol");
  users.fields.removeByName("kvkk_onay");
  users.fields.getByName("email").onlyDomains = [];
  users.otp.enabled = false;
  users.passwordAuth.enabled = true;
  users.createRule = "";
  users.updateRule = "id = @request.auth.id";
  app.save(users);
});
