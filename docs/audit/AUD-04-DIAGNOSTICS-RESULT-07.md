# AUD-04 — Tanılama IPC işlem sonucu

02.01.2027 · başlangıç `9afb0708c7d4ad2f0651992c0ad4c7f89dfc5b38`.

Kök neden: diagnostics servisinin unavailable dönüşü set/clear/export için de ok:true ile sarılıyordu; background mutasyon başarı yolunda eski genel hata rozetini temizleyebiliyordu. Eksik servis de başarılı mutasyon gibi görünüyordu.

Düzeltme: status ok:true/unavailable olarak okunabilir kalır; set/clear/export unavailable veya servis yoksa ok:false DIAGNOSTICS_UNAVAILABLE. Mevcut boolean doğrulaması servis yokken de geçerli. Popup set/clear başarısızlığında durumu tekrar okur, okunamazsa unavailable gösterir, ilk hata korunur; mevcut TR/EN tanılama metni kullanılır. Başarılı işlemler, servis gizlilik fence'i, yetki ve canlı yollar değişmez. Background mevcut !ok dalını kullanır; bu hata yeni global rozet sınıfı değildir, önceki hatayı başarı diye temizlemez. Koruma sonucu denetimi ayrı açık.

İzole V8 gerçek handler zarfı: önce 2/8, sonra 8/8 PASS (eksik servis ve unavailable status/set/clear/export); JS syntax PASS. İki Node regresyonu gerçek diagnostics servisiyle ve iki Chromium fixture senaryosu eklendi; yeni CI açık. Native Edge değil. R09 yeni onaylı non-UI pin messaging.js SHA-256 78993e107f2ffda2bb365faa675fe1f48f5885c9993ddfbd66448e4c8d649efc; mevcut 16 pin korunur. Son kaynak CI 53293589244 247/247 PASS. 27/42 REVIEWED, 6 PARTIAL, 9 OPEN; 35/73 AC, 7/12 paket, RC.6 değişmedi. RELEASE_READY=false.

**CI:** Tanılama CI: 53294516615 / job 165046174048 / 249/249 PASS, fail/skip 0; Chromium, perf, package, R09 SUCCESS (18 eşit, 17 pinli).
