/// <reference path="../pb_data/types.d.ts" />

// Örnek veri: konumlar uydurmadır, gerçek kutular girilince panelden silinmeli.
migrate((app) => {
  const kutular = app.findCollectionByNameOrId("kutular");
  const ornekKutular = [
    [40.9953, 39.7745, ["plastik", "kagit"]],
    [40.9961, 39.7731, ["cam", "metal"]],
    [40.9944, 39.7758, ["plastik", "kagit", "metal"]],
    [40.9969, 39.7752, ["pil", "e_atik"]],
    [40.9938, 39.7736, ["kagit"]],
    [40.9958, 39.7769, ["plastik", "cam"]],
    [40.9947, 39.7722, ["pil"]],
    [40.9972, 39.7738, ["plastik", "kagit", "cam", "metal"]],
  ];
  ornekKutular.forEach(([lat, lon, turler], i) => {
    const r = new Record(kutular);
    r.set("ad", `Örnek Kutu ${i + 1}`);
    r.set("konum", { lat, lon });
    r.set("turler", turler);
    r.set("tarif", "Örnek veri — gerçek konumla değiştirin");
    app.save(r);
  });

  // Sunumdaki örnekler; biyoloji ekibi doğrulayana kadar dogrulandi = false.
  const rehber = app.findCollectionByNameOrId("rehber");
  [
    ["Karton kahve bardağı", "kağıt bardak, çay bardağı", "genel", "İçindeki polietilen astar nedeniyle kâğıt kutusuna atılamaz."],
    ["Yağlı pizza kutusu", "pizza kartonu", "genel", "Yağ, kâğıt liflerini bozduğu için geri dönüşümü engeller."],
    ["Termal fiş", "fatura, market fişi, pos fişi", "genel", "Bisfenol içerdiği için genel atığa atılmalıdır."],
    ["Pil", "kalem pil, şarj pili", "pil", "Ağır metaller toprağa ve suya karışmaması için pil kutusuna atılmalıdır."],
  ].forEach(([ad, es, kutu, gerekce]) => {
    const r = new Record(rehber);
    r.set("ad", ad);
    r.set("es_anlamlilar", es);
    r.set("kutu", kutu);
    r.set("gerekce", gerekce);
    app.save(r);
  });
}, (app) => {
  app.db().newQuery("DELETE FROM kutular WHERE tarif LIKE 'Örnek veri%'").execute();
  app.db().newQuery("DELETE FROM rehber WHERE dogrulandi = FALSE AND ad IN ('Karton kahve bardağı', 'Yağlı pizza kutusu', 'Termal fiş', 'Pil')").execute();
});
