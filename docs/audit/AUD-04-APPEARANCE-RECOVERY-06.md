# AUD-04 — Görünüm ayarı yazma hatasında görünür durumun uzlaştırılması

02.01.2027 · başlangıç `f33047c77428543752a6a2566101c6063c63e6b0`.

Kök neden: change olayında HTML kontrolü yeni değeri hemen gösterir; ui.settings.appearance başarısız olursa run() yalnız hata gösterir ve başarılı işlem sonrası refresh yoluna girmez. Seçili tema/dil/ölçek/kompakt/bildirim değeri gerçekte doğrulanmış görünümden farklı kalabilir.

Düzeltme: mevcut görünüm kontrolleri eşleme kodu renderAppearanceFields ile ortak kullanılır. Başarısız yazımda önce son doğrulanmış tercih görünür hale getirilir, sonra mevcut refresh() ile kalıcı durum yeniden okunur. Yazım gerçekleşip onay kaybolduysa gerçek kayıt gösterilir. Yeniden okuma da başarısızsa son doğrulanmış görünüm ve özgün yazım hatası korunur; mevcut refresh stale fence devrededir. Başarılı yazım yolu değişmedi; hiçbir yeni yazım, izin veya canlı özellik yok.

Chromium fixture: reddedilen yazım ve kaybolan onay (gerçek fixture store commit) senaryoları eklendi. Bu tur aday kaynak/fixture JS sözdizimi kontrolü ve izole handler fixture dışında tam tarayıcı çalıştırılmadı; CI açık. Native Edge NOT_TESTED.

Son kaynak CI 53292483071 / job 165039846210, 247/247 PASS, fail/skip 0. 25/42 REVIEWED, 6/42 PARTIAL, 11/42 OPEN; RC.6, 35/73 AC, 7/12 paket değişmedi. RELEASE_READY=false.

İzole V8 handler fixture: önce 0/3, sonra 3/3 PASS (reddedilen yazım, commit sonrası kayıp onay, yeniden okuma hatası); tam DOM/Node testi değildir.

**CI:** Görünüm CI: kaynak c9e0c2c201c3a16f0dbf465a1706b3da80380065, run 53293589244 job 165043305128 SUCCESS, 247/247, fail/skip 0; Chromium UI, performans, paketleme ve R09 SUCCESS (19 eşit, 16 pinli).
