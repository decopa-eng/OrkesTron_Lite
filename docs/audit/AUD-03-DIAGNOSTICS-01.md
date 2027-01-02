# AUD-03 — Tanılama bütünlüğü 01

02.01.2027 · RC.6 kaynak `210fdb670af50c53b433b5f3144c031132c0ea0b`, iç ZIP SHA-256 740a01a92fd85206beafadaedde3acb1f665ed6110f020cfb4342cbf4a333437 doğrulanmış. T07-13/T10. 

| ID | Kök neden | Düzeltme |
|---|---|---|
| AUD-03-01 | load, enabled=true değerini eksik/bozuk envelope'da dahi opt-in olarak kabul ediyor | Exact own-key boolean enabled ve array events, yalnız geçerli envelope detail yetkisi; malformed kayıtta detail false, izinli geçerli olayları temizleyerek koru; explicit opt-in |
| AUD-03-02 | append, load içinde doğrulanan clock dışında ikinci doğrulanmamış örnek okuyor | load ve append aynı doğrulanmış zaman örneğini kullanır; ikinci clock çağrısı kaldırıldı; NaN/invalid timestamp yazılmaz |

Yerel Node v22.16.0, doğrulanmış RC.6 ZIP açılarak `tests/aud03-diagnostics.test.js` çalıştırıldı. Önce 1/3 PASS, 2 FAIL (malformed opt-in ve 2 clock çağrısı); sonra 3/3 PASS, fail/skip 0. Geçerli opt-in ve izinli olaylar, invalid/future pruning, explicit enable ve temel hata kaydı korunur. Yeni diagnostics.js SHA-256 4c1a57af5297c36292b8a8c2b7dd0ce10256ccb12e68260715a7de1ed885a6b8; scope pin eklendi.

İncelenen diagnostics.js işlevleri: valid, validEnvelope, size, serial, load, save, append, safe, record, transitions, status, setEnabled, clear, export; background storage event ve çağrı sözleşmesi, mevcut T07-13 testleri okundu. Bozuk storage örneği sentetik, gerçek kullanıcı verisinde meydana geldiği iddia edilmez. Geçerli kayıt formatı ve anonim allowlist değişmedi; yeni izin veya veri toplama yok. Tek yazıcı ve mevcut privacy epoch/readback sözleşmesi korunur. Gerçek kullanıcı opt-out yazım başarısızlığı ve worker yeniden başlatma için dağıtık atomiklik garantisi yok. Tam CI 53284013316 job 165013030397 SUCCESS, 217/217 fail/skip 0; DOM/perf/ZIP/R09 kapıları PASS. Gerçek Edge saha ayrı. RELEASE_READY=false.
