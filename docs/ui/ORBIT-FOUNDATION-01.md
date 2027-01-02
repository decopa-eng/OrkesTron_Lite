# ORBIT — İlk görünür temel dilimi 01

02.01.2027 · başlangıç `dfa223638c655d32155489ddbbd733836df1ad67`, son üretim CI `3ea6d609` 259/259 PASS. Kullanıcı R10 uygulamaya devam talimatı verdi.

- [UI-01 envanter](ORBIT-UI-INVENTORY-R10.md): 174/174 ID, 64/64 literal bind, 40 loop hedefi, 346 locale satırı, 42 literal API tipi; source/fixture referansları. Baseline görsel artifact metadata doğrulandı; byte/görsel yeniden incelemesi açık.
- UI-02: özgün yerel inline yörünge markası, focusable=false/aria-hidden, tema uyumlu geometri; mevcut logo/toolbar PNG, manifest ve notification path değişmedi. 5.3.0 referansından görsel ilham ve R05 köken yetkisi; üçüncü taraf SVG aktarımı yok. Raster 16/32/48/128 ve optik görsel kabul açık.
- UI-03: Obsidian Sapphire semantik tokenları, raised/input/secondary/brand, dark/light/system, corrected light border, forced-colors mapping; type scale, 8/12 radius, reduced motion, primary hover. 104/104 temel/hover hesap PASS; actual computed CSS Chromium matrisi genişletildi, CI bekliyor.
- UI-04 başlangıcı: nav grup, form yüzeyi, ana/ikincil eylem, hata/durum ve seçili sohbet hiyerarşisi. Mevcut stop ve dar popup intrinsic korunur; HTML ID dizisi eşit; popup.js/locale.js/manifest/servis/yürütme/izin değişmedi. Tam bileşen ve ekran uyarlaması açık.
- Yeni browser test: önceki 14 contrast çiftini koruyan geniş matris (tema başına >=52), dekoratif markanın görünürlüğü ve focus dışı olması. JS sözdizimi PASS; gerçek Chromium/Edge veya görsel acceptance bu tur tamamlanmadı. Sadece mevcut kaynak push CI; ek tam test dispatch yok.
- İlk production UI değişiminde plan gereği T10-01/02/03, T11-01/02/03 tekrar IN_PROGRESS. 29/73 kesin AC, 6/12 T paketi. ORBIT UI kesin ağırlık %0 (kısmi iş UI-01/02/03/04; son kabul kapıları açık). RC.7 sabit eski dağıtım; yeni paket oluşturulmadı. RELEASE_READY=false.

**CI readback:** CI 53321337907/job 165130597100 SUCCESS: 259/259, fail/skip 0; DOM/layout/perf/package/R09 PASS, computed contrast 104/104; ZIP_REFERENCE 41 files/341723 source B/113409 ZIP B, SHA-256 615e31250a5849ba1a6e60812ff3f56aae7f3d9df1c20f53b2fd99cfbb2abd5f; manifest/non-UI scope PASS.
