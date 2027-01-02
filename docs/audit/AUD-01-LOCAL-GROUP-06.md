# AUD-01 — Yerel IPC zarfı ve worker journal grubu 06

02.01.2027 · kaynak `c9e0c2c201c3a16f0dbf465a1706b3da80380065`. Görünüm CI: kaynak c9e0c2c201c3a16f0dbf465a1706b3da80380065, run 53293589244 job 165043305128 SUCCESS, 247/247, fail/skip 0; Chromium UI, performans, paketleme ve R09 SUCCESS (19 eşit, 16 pinli).

| Kaynak | Git blob | İncelenen kapsam |
|---|---|---|
| `src/adapters/chatgpt/capabilities.js` | `f320497fa47615c7bd59f7b52cd9dcdfa6588014` | Saf yerel durum gösterimi; varsayılan manualPreparation AVAILABLE, confirmed ve automatic BLOCKED, providerState UNKNOWN. Dört boolean kombinasyonu izole V8 kontrolünde PASS. Deneysel durum sağlayıcı yetkisi değildir. |
| `src/services/worker-boundary.js` | `cd15346ca946675dbe83e03f1ad42d9c4ae5531b` | validBoundary, browserClock, matchBoundary, immutable capture, çatışma, exact read/persist, serial fail latch, save/consume/revoke. worker-boundary.test.js (5), aud03-worker-record.test.js (3), son CI PASS. Journal gelecekteki yerel recovery sözleşmesi; üretim bağlantısı veya recovery yetkisi verilmez. |
| `src/services/messaging.js` | `01e9dacbdcc68e73dab946659f68719ccf25064a` | parseRequest ve yönlendirme envanteri; 50 benzersiz mesaj türü, 458 izole zarf kontrolü, hata 0. Eksik alan, fazla alan, sürüm, yabancı sender/frame reddi. diagnostics.status grup fallback dahil tüm 50 türün kaynak dispatch karşılığı bulundu. Handler işlevlerinin tüm değer/sonuç kombinasyonları henüz denetlenmiş değildir; PARTIAL. |

Mevcut IPC bütünleşik kanıtları: foundation.test.js, settings-store.test.js, command-library.test.js, builder.test.js, chat-targets.test.js, rollover-transfer.test.js, UI fixture. İzole V8 parser deneyi alan şekli içindir (null placeholder); servis eylemleri, canlı sağlayıcı, tarayıcı veya gönderim çalıştırılmadı. Yeni Node suite testi iddiası yok.

**Açık IPC konu:** tanılama/koruma servisleri bazı başarısızlıkları ok:true içindeki unavailable/fault durumuyla döndürür; arka plan başarı/hata rozet davranışı ve UI mutasyon hatası gösteriminin uçtan uca sözleşmesi ayrıca incelenecek. Bu kayıt bunların nihai kabulü değildir. Worker journal arıza latch'i mevcut instance ile sınırlıdır; gerçek worker recovery ve harici yetki ayrı açık. Hiçbir otomatik özellik etkinleştirilmedi, izin veya runtime yolu eklenmedi.

**Sonuç:** iki yerel kaynak REVIEWED, IPC zarfı PARTIAL. Üretim kaynakları/testler değiştirilmedi. 27/42 REVIEWED, 6/42 PARTIAL, 9/42 OPEN. RC.6 saha paketi, 35/73 AC, 7/12 paket değişmedi. RELEASE_READY=false.
