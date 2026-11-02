/// <reference path="../pb_data/types.d.ts" />

// TASLAK liste: proje ekibi KTÜ'nün güncel fakülte listesiyle doğrulamalı.
const FAKULTELER = [
  "dis_hekimligi", "eczacilik", "edebiyat", "fen", "iibf", "ilahiyat", "mimarlik",
  "muhendislik", "orman", "saglik_bilimleri", "tip", "of_teknoloji", "surmene_deniz", "diger",
];

migrate((app) => {
  // QR etiketindeki gizli kod: API'de görünmez, yalnızca görevli etiket sayfası ve panel görür
  const kutular = app.findCollectionByNameOrId("kutular");
  kutular.fields.add(new TextField({ name: "qr", hidden: true, autogeneratePattern: "[a-z0-9]{12}" }));
  app.save(kutular);
  for (const k of app.findAllRecords("kutular")) {
    k.set("qr", $security.randomStringWithAlphabet(12, "abcdefghijklmnopqrstuvwxyz0123456789"));
    app.save(k);
  }

  // Fakülte bir kez seçilir; sonra yalnızca panelden değişir (lig için fakülte değiştirip puan taşımayı önler)
  const users = app.findCollectionByNameOrId("users");
  users.fields.add(new SelectField({ name: "fakulte", values: FAKULTELER, maxSelect: 1 }));
  users.updateRule = 'id = @request.auth.id && @request.body.rol:isset = false && (@request.body.fakulte:isset = false || fakulte = "")';
  app.save(users);

  // Puanları yalnızca sunucu hook'ları yazar
  const puanlar = new Collection({
    type: "base",
    name: "puanlar",
    listRule: "kullanici = @request.auth.id",
    viewRule: "kullanici = @request.auth.id",
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      { name: "kullanici", type: "relation", collectionId: users.id, maxSelect: 1, required: true, cascadeDelete: true },
      { name: "tur", type: "select", values: ["qr", "bildirim", "bilgi"], maxSelect: 1, required: true },
      { name: "puan", type: "number", onlyInt: true },
      { name: "kutu", type: "relation", collectionId: kutular.id, maxSelect: 1 },
      { name: "bildirim", type: "relation", collectionId: app.findCollectionByNameOrId("bildirimler").id, maxSelect: 1 },
      { name: "created", type: "autodate", onCreate: true, onUpdate: false },
    ],
    indexes: ["CREATE INDEX idx_puanlar_kullanici ON puanlar (kullanici, created)"],
  });
  app.save(puanlar);

  // Fakülte ligi: bu ayın toplamları, herkese açık; kişi bazında puan göstermez
  const lig = new Collection({
    type: "view",
    name: "lig",
    listRule: "",
    viewRule: "",
    viewQuery: `SELECT u.fakulte AS id, SUM(p.puan) AS puan, COUNT(DISTINCT u.id) AS kisi
      FROM puanlar p JOIN users u ON u.id = p.kullanici
      WHERE u.fakulte != '' AND p.created >= strftime('%Y-%m-01 00:00:00.000Z', 'now')
      GROUP BY u.fakulte`,
  });
  app.save(lig);
}, (app) => {
  app.delete(app.findCollectionByNameOrId("lig"));
  app.delete(app.findCollectionByNameOrId("puanlar"));
  const users = app.findCollectionByNameOrId("users");
  users.fields.removeByName("fakulte");
  users.updateRule = "id = @request.auth.id && @request.body.rol:isset = false";
  app.save(users);
  const kutular = app.findCollectionByNameOrId("kutular");
  kutular.fields.removeByName("qr");
  app.save(kutular);
});
