# AUD-CI-02 — Tarayıcı hata bildirimi yaşam döngüsü fixture düzeltmesi

02.01.2027 · başlangıç `8d473bed0e414d1e351ea2fcf16361e2233677db`.

Koruma CI 53295058561 / job 165047876268: Node 252/252 PASS, fail/skip 0; Chromium FAIL `persistent error until dismissal`; perf/package/R09 adımları atlandı.

Kök neden: yeni koruma opt-out hata senaryosunda clear-error çağrısı eklenmişti. Daha sonraki mevcut UX regresyonu, hata bildiriminin açık kalmasını ve kullanıcının teknik ayrıntıyı açıp açıkça kapatmasını bekliyor. Başarılı recovery ve diğer yerel işlemler hata kutusunu otomatik kapatmıyor; yeni test önceki ortak fixture state beklentisini bozmuştu. CI logunda başarısız adım tam bu assertion'dır.

Düzeltme: erken kapatma kaldırıldı. Başarılı opt-out recovery sonrasında aynı PROTECTION_STORAGE_ERROR bildiriminin açık kaldığı ayrıca doğrulanır. Sonraki mevcut persistent error, teknik ayrıntı ve açık dismissal kontrolleri değiştirilmedi. Üretim kaynakları, izinler, manifest ve R09 pinleri değişmedi; mevcut test zayıflatılmadı. Fixture sözdizimi V8 PASS. Yeni bütünleşik CI henüz doğrulanmadı; gerçek Edge saha açık.

27/42 REVIEWED, 6 PARTIAL, 9 OPEN; 35/73 AC, 7/12 paket, RC.6 değişmedi. RELEASE_READY=false.

**Yeni CI:** Koruma recovery CI: kaynak ce68a2bab566ee4b97e2b166ee7c09ed0e5fe929 / run 53295362663 / job 165048852731 SUCCESS, Node 252/252, fail/skip 0; Chromium, performans, paketleme ve R09 SUCCESS (18 eşit, 17 pinli).
