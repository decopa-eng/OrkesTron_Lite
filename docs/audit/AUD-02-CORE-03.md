# AUD-02 — Çekirdek yerel sınırlar 03

Başlangıç `8d513eb4c401f40f2b7a8dc95c190366b4c50512`, 02.01.2027. Önceki bütünleşik CI 53260016005 (204/204) PASS.

| ID | Fonksiyon/kök neden | Etki ve düzeltme | AC |
|---|---|---|---|
| AUD-02-08 | session-clock.waitState örnek ve delay doğrulamadan aritmetik yapar | Eksik örnek TypeError, geçersiz sayı nonfinite WAITING, geçersiz delay READY üretebilir; geçersiz örnek/delay CLOCK_CHANGED, 0 remaining. Kalıcı ayar 3–300 saniye ve 2000ms sapma korunur. Sonraki AUD-CI-01 mevcut iç 0 sentinel'inin yanlış reddini düzeltti. | T06/T07 yerel saat |
| AUD-02-09 | session-record.sessionRecord yalnız count>limit ve eşitliği denetler | Negatif, NaN, fractional veya unsafe count/limit doğrudan kabul edilebilir; safe integer ve sınırlar sessionRecord girişinde reddedilir, transition da aynı doğrulamadan geçer. | T03/T06 kayıt ve sayaç |

Yerel Node v22.16.0, doğrulanmış RC.5 kaynak kopyası üzerine önceki AUD-02 değişiklikleri uygulanmış ortam. Önce 1/3 PASS, 2/3 FAIL (null saat örneği TypeError ve negatif count eksik exception). Sonra 3/3 PASS, fail/skip 0. Test `tests/aud02-clock-record.test.js`. 1ms bekleme, tam deadline, saat sıçraması, explicit restart ve stop, MAX_SAFE_INTEGER tamamlanma korunur. Bunlar saf fonksiyon sınırı testleridir; mevcut üretim çağrılarının zaten clockSample ve settings şemasıyla doğrulama yaptığı ayrıdır. Üretimde gerçek hatanın gözlendiği veya canlı otomasyonun hazır olduğu iddia edilmez.

İncelenen iki dosyadaki tüm tanımlı işlevler ve çağrı sözleşmeleri okundu; yeni testlerde clockSample/waitState/sessionRecord/transition/restartRecord/stopRecord doğrudan çağrıldı, validToken/sessionError mevcut doğrulama yollarında. Tam ürün AC ve tüm fonksiyonlar tamamlanmadı. Değişen dosyalar scope testinde SHA-256 pinli, 29 protected kaynak eşit ve 6 audit dosyası pinli olmalı. İzin, etkinleştirme, sağlayıcı veya otomatik devir davranışı değiştirilmedi. CI 53260334175 cancelled, tamamlanmış regresyon kanıtı değildir; sonraki birleşik CI açık. RELEASE_READY=false.
