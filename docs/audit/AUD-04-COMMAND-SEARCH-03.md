# AUD-04 — Komut kodu ve kimliği araması

02.01.2027 · başlangıç 978c6360fbca7c704f1564fa0bfb61845bff2306.

Kök neden: filterCommands yerel TR harf dönüşümünü yalnız kullanıcıya gösterilen adlara değil sabit komut kodu/kimliğine de uyguluyordu. Türkçe görünümde ULTIMATE/ultimate ve CUSTOM-ITEM/custom-item eşleşmeleri başarısızdı. Komut adı dil duyarlı kalır; sabit kod ve ID dil bağımsız toLowerCase ile eşleştirilir. Türkçe adlardaki noktalı/noktasız I ayrımı, filtreler, recent sırası ve kaynak koleksiyon değişmez. Sabit ASCII kodlar artık noktasız Türkçe I ile eşdeğer kabul edilmez; bu makine kimliği ile doğal dil ayrımıdır.

Yerel Node v22.16.0, başlangıç model Git blob 08f5189fc9bb65c2da9715e0352720aaed92f101 birebir eşit: tests/aud04-command-search.test.js önce 1/3 PASS, 2 FAIL; sonra 3/3 PASS, fail/skip 0. Source ve test node --check PASS. Aday kaynak blob 577c0dfa80b5c30159ca49845869fd45eacbf033, test blob 7c0f12c5fbc28c78046062db337ba25a9e1217b5. Değişiklik yalnız UI model; izin, IPC, sağlayıcı, depolama ve otomasyon değişikliği yok. Yeni bütünleşik CI açık; gerçek Edge saha kabulü değil.

Worker journal CI: source 978c6360fbca7c704f1564fa0bfb61845bff2306, run 53289798132 job 165031413525 SUCCESS, 241/241, fail/skip 0; UI/performance/package/R09 all SUCCESS, 19 unchanged and 16 pinned protected files. RC.6 saha dağıtımı, 35/73 AC ve 7/12 paket değişmedi. RELEASE_READY=false.

**CI:** Komut araması CI: kaynak 83ee9038c2124dfedf01ce00b6b159ee123317de, run 53290380308 job 165033217691 SUCCESS, 244/244, fail/skip 0; tüm Chromium UI/perf/package/R09 adımları SUCCESS; 19 protected dosya eşit, 16 SHA-pinned.
