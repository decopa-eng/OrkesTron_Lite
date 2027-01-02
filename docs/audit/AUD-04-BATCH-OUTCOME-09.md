# AUD-04 — Toplu işlem sonuçlarında hata görünürlüğü

02.01.2027 · başlangıç `9940d449ea4a50c6186516edd61d11b82cd99c89`.

Kök neden: background IPC envelope ok:true olduğunda fault temizliyordu. batchStart yerel sonuç listesinde bağımsız başarısızlıklar içerebilir; karışık veya tamamen başarısız liste başarı gibi global hata rozetini temizleyebiliyordu.

Düzeltme: saf operationOutcome sınıflandırması, batch item hatalarını tekilleştirerek mevcut hata ve tanılama yollarına aktarır. Hatalı veya boş sonuç başarı sayılmaz. Tam başarılı sonuç ve normal read/mutation/rejection önceki sözleşmesini korur. IPC response aynen kalır; toplu işlerin yürütülmesi, oturum, izin, sağlayıcı veya otomasyon davranışı değiştirilmez. Diğer toplu servislerin özel sonuç sözleşmeleri ayrı açık.

İzole V8 gerçek eski koşul ve yeni helper: 4/7 → 7/7 PASS; sözdizimi PASS. Üç Node regresyonu eklendi; yeni CI henüz doğrulanmadı. Native Edge değildir. R09 background.js pin 94500cf6089e09acb7a395b3737d785faf99b62e9c1502a38373cae701b7ff93; browser-status.js pin a4da5c782ff01983f2bfb44b883c78a8fe2ceba115fb61d2858794b35057ee67. Önceki CI 53295362663 252/252 PASS. 29/42 REVIEWED, 4 PARTIAL, 9 OPEN; 35/73 AC, 7/12 paket, RC.6 değişmedi. RELEASE_READY=false.

**CI:** Toplu sonuç CI: kaynak c49c07f741e9175d17132b2d53d71ecf73673828 / run 53296269963 / job 165051703185 SUCCESS, Node 255/255, fail/skip 0; Chromium, performans, paketleme ve R09 SUCCESS (17 eşit, 18 pinli).
