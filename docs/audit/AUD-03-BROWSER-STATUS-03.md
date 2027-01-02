# AUD-03 — Tarayıcı durum göstergesi ve bildirim kaydı 03

02.01.2027 · önceki HEAD `ebff3d16f02fdf8c7af75dd75f004c2d900593b2` · CI 53284573026 SUCCESS (220/220). T09/T10.

| ID | Kök neden | Düzeltme |
|---|---|---|
| AUD-03-05 | badge üç native işlemin bir kısmı başarısız olunca önceki fingerprint'i koruyor | Başarısızlıkta cache invalidate; sonraki sync gerçek göstergeleri tekrar yazar, önceki state dönse de |
| AUD-03-06 | JSON.stringify(old)!==JSON.stringify(next) anahtar sırasına duyarlı | Exact own-key fault/seen eşitliği; aynı içerik farklı sıralamada ek yazım yok; readback aynı eşitlik sözleşmesiyle |

RC.6 ZIP, browser-status.js git blob bdab1c011680505b817348c210b866cb3a0b4be7 güncel HEAD ile eşit. Node v22.16.0 `node --test --test-timeout=10000 tests/aud03-browser-status.test.js`: önce 0/2 PASS, sonra 2/2 PASS, fail/skip 0. Fixture 1: READY → kısmi native title failure/INTERVENTION_REQUIRED → READY; eski renk/sayaç yanlış kalıyordu, şimdi üç native özellik tekrar eşleşiyor. Fixture 2: serializer alan ve seen anahtar sırasını değiştiriyor; üç sync toplam 3→1 yazım; iki bildirim değişmedi. Bu yalnız sentetik işlem sayısı, gerçek disk/CPU ölçümü değil. Yeni SHA-256 5833d9fe87cc26b9b8b14a1ef523258fbad5670daf23d63d37ed2380a230bce5; blob 81fd9fd6ad0e4769344d54c7f7e2aa5ac84300dd. Scope pin eklendi.

İnceleme: badgeState, terminalEvent, createBrowserStatus/serial/badge/readLedger/notify/loadFault/sync/report/clearFault ve background bağlantısı. Bildirim öncesi durable dedup write/readback, native izin, visual/sound tercihi, safety latch görünümü, mevcut veri biçimi korunur. Native API başarısızlığında durum düzeltmesi sonraki sync'e bağlıdır; polling/retry döngüsü eklenmedi. Tam CI 53285132700 job 165016639553 SUCCESS; 222/222 fail/skip 0, bütün CI kapıları PASS. Gerçek Edge doğrulaması açık. Yeni izin/bağımlılık/otomasyon etkinleştirmesi yok. RELEASE_READY=false.
