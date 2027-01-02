# Foundation 05 — Chromium doğrulama engeli

02.01.2027 · kaynak `5f050192f7ded9cd2003bfee380dda6edd23beda`. CI 53324816687/job 165141664839 FAILURE; Node 261/261 PASS, fail/skip 0; Chromium DOM `FAIL: replacement backup loaded`; sonraki perf/package/R09/artifact adımları SKIPPED.

Kök neden adayı: test sürücüsünün --virtual-time-budget=20000 ile kullandığı sanal saat, gerçek native File.text()/Blob okuma ve tarayıcı IPC tamamlanmasıyla eşzamanlı değildir. Fixture replacement koşulu 150×20ms sanal polling ile ölçülür. Önceki başarılı commit'lerde aynı koşul PASS; son değişiklikler backup handler'ını değiştirmedi, fakat native okuma yarışını kesin olarak ispatlamıyoruz. Tek CI başarısızlığı üretim kusuru yoktur kanıtı değildir.

Düzeltme: yalnız test sürücüsü gerçek zamanlı CDP, mevcut R09 kalite harness'ındaki Chromium remote-debugging yaklaşımı; sınırlandırılmış startup, bağlantı, RPC ve 45s fixture bekleme; gerçek fixture PASS ve UX/layout JSON gereklidir. Yedek dosyası native File.text ile aynen okunur; mevcut 150×20ms fixture kontrolü, backup text exact equality, invalidated approval ve diğer bütün assertion'lar korunur. Hata durumunda sadece sentetik uzunluk, byte size, disabled ve teknik hata kodu; backup metni yok. Üretim kaynağı, manifest, feature gates, izin veya depolama değişmedi. Test syntax PASS; yerel Node/Chromium CDP bağlantı/navigasyon girişimi yapıldı, yerel Chromium organizasyon politikası 127.0.0.1 URL'yi engelliyor; tam yerel test çalıştırılamadı, bu engel aşılmadı. Yeni CI kök neden adayını doğrulamak veya ayrıntı sağlamak için gerekli; yeni PASS iddiası yok.

UI-01/02/03 önceki kaynak kabulü 23%; UI-04 IN_PROGRESS, UI-05 başlamadı. 29/73, 6/12, RELEASE_READY=false. Son bütünleşik başarı 53324109210 (260/260), 261 Node sonucu yeni tam CI başarısı değildir. Başarısız test çözülmeden yeni özellik veya paket üretilmez.

## Recovery 02 — startup

CI 53325862211/job 165144912461 FAILURE; Node 261/261 PASS; Chromium did not reach fixture: debugging port unavailable after 10s, first DBus stderr near deadline; perf/package/R09 skipped.

10s startup deadline proved insufficient in this run; actual underlying Chromium startup delay is not established. Startup now polls the per-profile port and actual page endpoint for up to 30s, validates port and HTTP response, checks process exit, logs startup elapsed time and last error. 45s real fixture deadline, exact native File.text/backup assertions, all other production and test assertions unchanged. No retry of failed fixture, no skip, no local policy bypass. Syntax PASS; new CI required; original backup failure remains unverified.

## Recovery 03 — synthetic focus safety regression

CI 53326342843/job 165146418112 FAILURE: Node 261/261 PASS, Chromium startup 817ms PASS; fixture `focus-time draft preserved` FAIL, later backup/perf/package/R09 not reached.

The failing scenario is the existing synthetic iframe draft-protection check, not the command library. Missing explicit focus-transition precondition is a fixture defect; the cause of this specific failed assertion is not established because old assertion combined three outcomes without diagnostic metadata. The test now uses the fixture foreground page, explicitly focuses an existing synthetic button, requires iframe document focus and the correct active element, requires empty initial draft, counts the real focus event, and retains UNKNOWN, unchanged new draft and unchanged click count assertions. Failure metadata only, no draft contents. No production adapter, permission, gate, storage or behavior change. Backup assertion unchanged. Syntax PASS; actual Chromium CI still required.

## Recovery 04 — exact fixture identity

CI 53326944740/job 165148352549 FAILURE: Node 261/261 PASS, Chromium startup 879ms; fixture outcome PASS (including exact backup replacement and focus draft protection), subsequent runner URL assertion FAIL at line 73: expected /fixture, actual /fixture#workspace-content. Perf/package/R09 not reached.

Confirmed root cause of the last failure: the real native skip link changes the same-document fragment, while the runner compares the complete URL literally. Allow only the empty fragment or #workspace-content and compare the complete remaining canonical URL to the expected fixture URL. Exact scheme/host/port/path/query and credentials comparison retained; unexpected fragments rejected. Local Node check 8/8 PASS (two allowed, six rejected), syntax PASS. Existing fixture assertions and evidence checks unchanged. No production changes; full CI still required. Original intermittent backup/focus failures passed in this observed fixture run; no claim of universal elimination.

## Recovery closure

CI 53327399482/job 165149821606 SUCCESS; 261/261, fail/skip 0; real Chromium DOM PASS, startup 5912ms, package/R09 PASS. ZIP_REFERENCE 41 files/348374 source B/115660 ZIP B/SHA-256 fa56d2338aba533cf88c73a8bcf4aed3d81fec95b44a6af88231a228ebf906fd. All existing backup/focus/skip link assertions passed. R09 500 records: selection p95 113.7→150.6ms, eventRefresh p95 190.2→238.1ms, review=[selection,eventRefresh]; 100 records review=[]. R09 baseline is historical, not a matched R10 baseline; formal R10 performance acceptance remains open. Performance work separate: [Foundation 06](ORBIT-FOUNDATION-06.md).
