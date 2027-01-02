# AUD-03 — Geçici gezinmede sekme koruması bırakma kaydı

02.01.2027 · başlangıç `2962635696729dcbe1a4658b576e3ec38ba8e76e`.

Kök neden: releaseLease, farklı pendingUrl durumunda same() false döndürdüğünde kesin kimlik değişikliği gibi release ledger kaydını siliyordu. Gezinme henüz commit edilmediyse iptal edilebilir; eski sekmeye dönüldüğünde autoDiscardable=false bırakma yükümlülüğü kayboluyordu.

Düzeltme: aynı native tab ID ve incognito olmayan görünümde farklı pendingUrl veya eksik committed URL, kesin farklı kimlik kanıtı sayılmaz. Gezinme sırasında yeni native mutation yapılmaz; mevcut uyarı ve kayıt korunur. Gezinme iptali sonrası eşleşen metadata gelirse normal release; farklı committed route doğrulanırsa eski kayıt bırakılır, yabancı sekmeye yazılmaz. Aktif sahiplik yeniden kurulmaz, yeni koruma/izin eklenmez.

İzole V8 JS harness (gerçek repo source ve adapter, dar fixture URL parser ve JSON storage clone; Node/Chromium değildir): önce 1/3 PASS, 2 FAIL; adayda 3/3 PASS. İptal, tamamlanmış yabancı rota, normal release. Üç Node regresyonu tests/aud03-release-metadata.test.js dosyasına eklendi; yeni CI açık. Gerçek Edge gezinme iptali saha kanıtı değildir. Başlangıç protection blob 58af37e86d0e16e8d828e7bb7beadd870aee27c3. R09 eski SHA-256 hesapla doğrulandı, yeni pin `f20f9b74ac55d403ca82b3217172d4abffc2b0488f2611da397442f3dcc7d9d0`.

Yedek hata görünürlüğü CI: kaynak 2962635696729dcbe1a4658b576e3ec38ba8e76e, run 53291752369 job 165037541561 SUCCESS, 244/244, fail/skip 0; Chromium UI, performans, paketleme, R09 SUCCESS (19 eşit, 16 pinli).

19/42 REVIEWED, 9/42 PARTIAL, 14/42 OPEN. RC.6, 35/73 ürün AC, 7/12 paket değişmedi. RELEASE_READY=false.

**CI:** Sekme koruması CI: kaynak 82e90c49e015a4e1c54b3a37d844d6afadcbcff5, run 53292483071 job 165039846210 SUCCESS, 247/247, fail/skip 0; Chromium UI, performans, paketleme ve R09 SUCCESS (19 eşit, 16 pinli).
