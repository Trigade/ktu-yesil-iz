/// <reference path="../pb_data/types.d.ts" />

const TURLER = ["plastik", "kagit", "cam", "metal", "pil", "e_atik"];

migrate((app) => {
  // Herkes okuyabilir, yalnızca yönetim panelinden (superuser) düzenlenir.
  const kutular = new Collection({
    type: "base",
    name: "kutular",
    listRule: "pasif = false",
    viewRule: "pasif = false",
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      { name: "ad", type: "text", required: true },
      { name: "konum", type: "geoPoint", required: true },
      { name: "turler", type: "select", values: TURLER, maxSelect: TURLER.length, required: true },
      { name: "tarif", type: "text" },
      { name: "foto", type: "file", maxSelect: 1, maxSize: 5242880, mimeTypes: ["image/jpeg", "image/png", "image/webp"] },
      // pasif: varsayılan false olsun ki yeni eklenen kutu unutulmadan görünsün
      { name: "pasif", type: "bool" },
    ],
  });
  app.save(kutular);

  const rehber = new Collection({
    type: "base",
    name: "rehber",
    listRule: "",
    viewRule: "",
    createRule: null,
    updateRule: null,
    deleteRule: null,
    fields: [
      { name: "ad", type: "text", required: true },
      { name: "es_anlamlilar", type: "text" },
      { name: "kutu", type: "select", values: [...TURLER, "genel"], maxSelect: 1, required: true },
      { name: "gerekce", type: "text" },
      { name: "kaynak", type: "text" },
      { name: "dogrulandi", type: "bool" },
    ],
  });
  app.save(rehber);
}, (app) => {
  app.delete(app.findCollectionByNameOrId("rehber"));
  app.delete(app.findCollectionByNameOrId("kutular"));
});
