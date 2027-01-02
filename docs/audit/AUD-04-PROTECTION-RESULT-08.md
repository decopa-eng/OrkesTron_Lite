# AUD-04 — Koruma IPC işlem sonucu

02.01.2027 · başlangıç `b71840db6984ae42add50a2f909b1b211f456f93`.

Kök neden: koruma servisinin yakalanan storage hatası, doğrulanamayan bırakma ve desteklenmeyen native işlem sonucu IPC'de ok:true olarak bildiriliyordu. Önceki hata rozeti temizlenebiliyordu. Tarihsel fault alanı tek başına yeni işlemin başarısız olduğuna kanıt değildir.

Düzeltme: setEnabled için yakalanan mevcut hataya operationError eklenir (status/sync davranışı değişmez); IPC eksik servis, uyuşmayan tercih, kullanılamayan açma veya doğrulanamayan bırakmayı ok:false ve mevcut snapshot ile bildirir. UI snapshot gösterir; transport hatasında indeterminate ve bilinmiyor, hata görünür. Tarihsel fault tek başına başarıyı engellemez. Kapalı/aktif olmayan oturumda geçerli kayıtlı opt-in ve OFF olağan başarıdır. Yeni izin, otomatik özellik veya güç davranışı yok.

İzole V8 gerçek handler ve service ile fixture storage, native güç stubları: önce 4/9, sonra 9/9 PASS. Sözdizimi PASS; üç Node ve Chromium başarısız opt-out / kurtarma senaryosu eklendi. Native Edge değil; yeni CI açık. R09 mevcut 17 pin kapsamı korunur; yalnız iki hash değişti. Tanılama CI: 53294516615 / job 165046174048 / 249/249 PASS, fail/skip 0; Chromium, perf, package, R09 SUCCESS (18 eşit, 17 pinli).

27/42 REVIEWED, 6 PARTIAL, 9 OPEN; 35/73 AC, 7/12 paket, RC.6 değişmedi. RELEASE_READY=false.

**CI:** Koruma CI 53295058561 / job 165047876268: Node 252/252 PASS, fail/skip 0; Chromium FAIL `persistent error until dismissal`; perf/package/R09 adımları atlandı. Fixture düzeltmesi: [AUD-CI-02](AUD-CI-02-ERROR-LIFETIME.md).

**Yeni CI:** Koruma recovery CI: kaynak ce68a2bab566ee4b97e2b166ee7c09ed0e5fe929 / run 53295362663 / job 165048852731 SUCCESS, Node 252/252, fail/skip 0; Chromium, performans, paketleme ve R09 SUCCESS (18 eşit, 17 pinli).
