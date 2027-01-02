# AUD-04 — Yerel koruma ve tanılama durum okuma hatası

02.01.2027 · başlangıç `8dfe1c200ea87c0526cd903ef2513ec29cde6891`.

Kök neden: refresh ve tanılama paneli toggle IPC okuması başarısız olduğunda yalnız error banner güncelleniyor, önceki koruma tercihi/detayı veya tanılama sayısı güncel gibi kalıyordu.

Düzeltme: readProtection/readDiagnostics ortak read yordamları başarılı snapshot'ı gösterir; hata durumunda koruma indeterminate/bilinmiyor, tanılama indeterminate/unavailable olur ve özgün hata tekrar fırlatılır. Tanılama servisinin unavailable snapshot'ı da belirsiz gösterilir. Başarılı okuma indeterminate durumunu temizler. Mevcut başarısız mutasyon hata yolu aynı gösterim yordamlarını kullanır. Yerel tercih, kayıt, native güç işlemi, izinler ve canlı sağlayıcı davranışı değişmez.

İzole V8 gerçek render/read yardımcıları ve DOM stub: önce 2/4, sonra 4/4 PASS; eski okuma yalnız mevcut render çağrısını içerir. Sözdizimi PASS. İki Chromium status transport failure/recovery senaryosu eklendi, yeni CI açık. Tam tarayıcı veya native Edge bu tur çalıştırılmadı. Son CI 53297109827 257/257 PASS. 34/42 REVIEWED, 5 PARTIAL, 3 OPEN; 35/73 AC, 7/12 paket, RC.6 değişmedi. RELEASE_READY=false.

**CI:** Yerel durum okuma CI: kaynak d00bc71a34c701060f69fb469b9cde7743453604 / run 53297934819 / job 165056974913 SUCCESS, Node 257/257, fail/skip 0; Chromium, performans, paketleme ve R09 SUCCESS (17 eşit, 18 pinli).
