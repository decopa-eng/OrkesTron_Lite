# AUD-01 — Son kaynak grubu ve paket kapısı 12

02.01.2027 · inceleme kaynağı `6cedea4adf2d3bbe6643f4eaa8a987024a6351ba`; üretim/test kaynağı `d00bc71a34c701060f69fb469b9cde7743453604`. GitHub compare bu iki commit arasında yalnız altı doküman değişikliği gösterir. CI 53297934819 / job 165056974913: 257/257 PASS, fail/skip 0, Chromium/perf/package/R09 PASS; ZIP_REFERENCE 41 dosya, 337455 kaynak baytı, 112049 ZIP baytı, SHA-256 6e0c77b3c74b5c8d5b6860da38261d9331a46d2affe002c083dd60b30557d9e5.

| Kaynak | Git blob | İnceleme sınırı |
|---|---|---|
| src/background.js | 80d764f6ba55c88bb680a44a968eb4748302ae76 | Runtime yönlendirme, ayrı message türleri, gate/permission revocation, native metadata olayları, storage/scheduler/badge bağlantıları; yerel kaynak incelemesi. |
| src/services/messaging.js | 83699ff2aafd5afbcbd2513a915d79eeae35b9e5 | 50 route allowlist, sender/frame/origin sınırı, yalnız tanımlı alanlar, servis sonuçları ve hata sanitizasyonu; önceki 458 parser kontrolü ve IPC regresyonları. |
| src/adapters/chatgpt/live-probe.js | 43a62e9806054be4419c18375f458bdb0f46d66c | Salt okunur kontrol ipucu, authority NONE, document ve izin doğrulaması, belirsiz sinyal, geçersizleştirme. |
| src/adapters/chatgpt/live-send.js | da18768ce2c2f1a6067075f24b0cd607051c0e64 | Mevcut deneysel sınırların kaynak incelemesi: açık yetki, belge/işlem bağı, taslak koruma, iptal ve belirsizlikte durma, kanıt sınırı. |
| src/services/automatic-continuation.js | ef8870047ae66d8e99dcda9339da9f9606f8092a | Varsayılan kapalı ayrı gate, in-memory lease, iptal ve yeniden oluşturma sınırları; yeni yetki veya davranış eklenmedi. |

45 mevcut ortak test envanteri: live-probe 4, live-send 23, feature-gate 7, aud04-feature-record 3, worker-boundary 5, aud03-worker-record 3. Risk odaklı test gövdeleri (probe 4, draft/cancel/timeout/restart/gate revocation ve cold mode revocation) okundu. Tam kaynak incelemesi tamamlandı; mevcut test kanıtı tekrar çalıştırılmadı. REVIEWED yalnız kaynak incelemesi demektir, bütün davranışların kanıtlandığı veya sağlayıcı uygunluğu anlamına gelmez.

**Açık risk ve sınırlar:** read-only probe native Promise'lerinin her durumda sonlanması kanıtlanmamıştır; takılan native istek durumunda in-flight kayıt çözülmeyebilir. Bu, mevcut testlerin kapsam boşluğudur; gerçek saha olayı doğrulanmadı. Native browser/worker yarışları, gerçek sağlayıcı arayüzü ve kullanım koşulları kabul edilmedi. Herhangi bir canlı çalıştırma, otomatik arming, gate genişletmesi veya sağlayıcı erişim değişikliği yapılmadı. Otomatik devir UNAVAILABLE; deneysel onaylı/otomatik tercihler varsayılan kapalı. Gerçek Edge saha, sağlayıcı yazılı yetki/uygunluk ve gerekli ürün kabul kriterleri açık kalır.

**Paket kararı:** mevcut doğrulanmış `d00bc71a34c701060f69fb469b9cde7743453604` kaynağına sabit RC.7 paket workflow'u eklenir. 41 dosya allowlist, git mode/blob ve byte eşitliği, çift deterministik build, ZIP CRC, CI'daki kesin boyut/hash eşitliği zorunlu. Paketleme sonucu ve gerçek artifact bağımsız doğrulanmadan yeni dağıtım teslim edilmiş sayılmaz; RC.6 mevcut doğrulanmış paket olarak kalır. Sadece ücretsiz standard runner, tek paket işi; tam CI tekrarı yok.

42/42 kaynak dosyası REVIEWED (yerel kaynak incelemesi); 35/73 kesin AC, 7/12 paket. RELEASE_READY=false.
