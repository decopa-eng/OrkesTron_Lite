# AUD-02 — Yedek içe aktarma 02

2027-01-02 · Sabit önceki kaynak `7419e757763b60a6ac846497906239aa7e55e154` · T03-02/06. Önceki tam CI 53259521049 PASS (201/201).

İncelenen işlevler: backup.encodeBackup/decodeBackup/describeBackup, settings-store.prepareImport/applyImport/mutate/read/writeChecked/equal; ilgili T03 ve R07 backup roundtrip/migration/checkpoint testleri. Backup export checkpoint içermez; legacy v1 ve v2 şeması korunur; bozuk/oversize veri reddedilir, onay/token tek kullanımlı, mevcut checkpoint korunur. Encode/decode/describe için yeni somut kusur tespit edilmedi.

| Bulgu | Kök neden | Düzeltme |
|---|---|---|
| AUD-02-05 | applyImport önceki read'de revision kontrol ediyor, mutate ikinci read'i yeniden doğrulamıyor | Doğrulama actual mutate read'inde; mevcut revision/record farklıysa IMPORT_STALE |
| AUD-02-06 | Aynı revision ile değişen içerik (sentetik harici kayıt değiştirme) eski preview'ı geçerli bırakıyor | Bounded exact validated preview base saklanır ve compare edilir; yeni state korunur |
| AUD-02-07 | Başarılı import 3 storage get + 1 write | Redundant read kaldırıldı; 2 get + 1 write (mutation read ve verified readback) |

Yerel Node v22.16.0: önceki 7419e75 settings-store.js SHA-256 cec0de82f256776c74d62f77dd9821e72e345814eeeb67159f66083db2a20f2e, doğrulanmış RC.5 iç ZIP üzerine önceki fix uygulanıp hash eşleşmesi sağlandı. Üç sentetik test önce 3/3 FAIL (iki eksik rejection, get 3≠2), düzeltme ardından 3/3 PASS, fail/skip 0. Yeni settings-store.js SHA-256 62a8b6e7aec1685838267e621f97b3164f30f5bb3b2bde575c48468277140dc2; R09 scope hash pin güncellendi. Test: `tests/aud02-backup.test.js`. Bütünleşik CI 53260016005 job 164936657700 SUCCESS: 204/204, fail/skip 0; DOM/UX/layout/a11y/perf/ZIP PASS, iki perf review=[].

Sınır: native storage için dağıtık atomik CAS yok; test ikinci read anındaki değişimi ve readback'te görülen farklı geçerli kayıtla conflict'i doğrular, bütün olası dış yazıcı zamanlamalarını garanti etmez. Mevcut tek yazıcı, backup token, checkpoint koruma, failure/readback sözleşmeleri ve kapalı özellikler korunur. Preview base en fazla mevcut 512KiB envelope sınırıyla bounded, yalnız pending yaşam süresince bellekte; ekstra persistent veri yok. Gerçek CPU/RAM performans iddiası yok, yalnız ölçülen çağrı sayısı. Diğer store fonksiyonlarının tam davranış denetimi açık. RELEASE_READY=false.
