# AUD-04 — Yerel özellik tercihi kayıt sınırı

02.01.2027 · başlangıç 20f1242a3891a794206d5e489e8fb15d0737f763. Kaynak Git blob 58f0474fba34427c4fe3d27ddfe115bcf1e6d8f7, yerel kopya git hash-object ile eşit doğrulandı.

Kök neden: valid() sadece iki enumerable alan, version ve boolean değer kontrol ediyordu. Sentetik storage/changed girdisinde özel alanlı dizi veya prototipten gelen version/tercih, geçerli kayıt gibi kabul edilebiliyor. Gerçek Edge depolama serileştiricisinin bu şekilleri ürettiği kanıtlanmadı; yerel sınır kusuru.

Düzeltme: mevcut ortak valid() plain/null-prototype object, iki exact own-key ve mevcut version/boolean şartlarını birlikte arar. Başlatma, readback ve dış değişiklikte aynı doğrulama uygulanır. Mevcut geçerli kayıtlar, explicit confirmation, revoke, varsayılan kapalı durum, schema ve izinler korunur. Yeni aktivasyon yolu, canlı otomasyon veya sağlayıcı çağrısı yok.

Node v22.16.0: tests/aud04-feature-record.test.js önce 1/3 PASS, 2 FAIL; sonra 3/3 PASS, fail/skip 0. Node --check iki dosyada PASS. Yeni source blob 3cf7da8b0b51d6806ab54e00b096ce40a809bcf6, test blob b969a9fe0f89d9e2ea447287ea75618d6a2a5da7; source SHA-256 2efd31520126791ea79b3b6419926a9c8d4a80d8dc82fe3532353e840c0e60b1. R09 scope pin eklendi. Tam CI açık. Saha/sağlayıcı yetki kabulü yapılmadı.

Önceki UI search CI 53288663224 job 165027818399 SUCCESS, 235/235; bütün adımlar SUCCESS. RC.6 saha dağıtımı ve 35/73 ürün AC, 7/12 paket değişmedi. RELEASE_READY=false.

**CI:** Feature record CI: source 08ff3e0c7f3cbb945ed03854ef9cd3736fed914c, run 53289249771 job 165029668950 SUCCESS, 238/238, fail/skip 0; all UI/performance/package/R09 steps SUCCESS, 20 unchanged and 15 pinned protected files.
