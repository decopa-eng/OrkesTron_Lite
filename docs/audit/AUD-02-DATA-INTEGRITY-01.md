# AUD-02 — Veri bütünlüğü 01

Başlangıç: RC.5 kaynak `0f038c66374df9369d1f5d351249b83ce5b3cc77`. Yerel Node v22.16.0, dağıtım iç ZIP SHA-256 9bbc913da0cb7223afdf20d28520c6de6ec176dcac91889a52f1af5d2d96620a. 02.01.2027.

| ID | Kaynak ve kök neden | Etki / düzeltme | İlgili AC |
|---|---|---|---|
| AUD-02-01 | settings-schema.ids: map boş indeks atlar, Set bir undefined kabul eder | Seyrek favori/recent dizi JSON null üretebilir; own-index ve commandId doğrulaması, işlem öncesi red | T03-01/02, T04 |
| AUD-02-02 | rollover-transfer.validKeys: every boş indeks atlar | Seyrek geçmiş/excluded listesi kabul edilip null oluşturabilir; her indeks ve anahtar doğrulanır, mevcut geçerli kayıt/kapasite korunur | T07-19/20 |
| AUD-02-03 | builder.validate: some boş indeks atlar | Hatalı principle listesi sessizce kısalır; her own-index seçimi doğrulanır | T05-01/02 |
| AUD-02-04 | settings-store.equal: Object.keys array length içermez | Kalıcı readback farklı uzunluğu eşit sayabilir; dizi length açık karşılaştırılır, bozuk yazım reddedilir ve önceki kayıt korunur | T03-02/03 |

RC.5 ile önceki üç seyrek dizi kabulü gerçek Node'da yeniden üretildi: favorite JSON [null], builder [], history [null]. Dört düzeltme yerel RC.5 kopyasında uygulanıp dört hedefli Node testi çalıştırıldı: 4/4 PASS, fail/skip 0. Testler `tests/aud02-data-integrity.test.js` içine taşındı. Tam CI 53259521049, job 164935080359 SUCCESS; 201/201, fail/skip 0; DOM/UX/layout/a11y/perf/ZIP PASS, scope 31 eşit + dört SHA-pinned dosya. İkinci dilim ayrı kayıtta. Dört değişen non-UI dosya SHA-256 pinli; eski R09 scope kanıtı tarihsel, başka non-UI drift reddedilir.

**İnceleme kapsamı:** schema.ids, transfer.validKeys/transferRecord, builder.validate ve store.equal/writeChecked/mutate etkileşimi. Bu dört dosyanın bütün fonksiyonları bitmiş sayılmaz. Core diğer dosyaları, prompt catalog/library/validation ve backup ilk okuma yapıldı; tam çağrı/test eşlemesi açık. Cross-key legacy checkpoint davranışı bilinçli review-only (mevcut test), korunur. İzin, canlı özellik, sağlayıcı çağrısı veya otomatik devir aktivasyonu değiştirilmedi. RELEASE_READY=false.
