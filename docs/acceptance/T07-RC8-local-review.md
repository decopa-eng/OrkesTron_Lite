# T07 — RC.8 sonrası yerel güvenilirlik incelemesi

02.01.2027 · RC.8 kaynak e070a2bee3bdcdbcac4fb8dd2d0fb5690bbc74a1, CI 53344607016 (264/264); dağıtım paketi değişmez. Bu tur ayrı main değişikliği, RC.8 etiketi/hash'i yeniden kullanılmaz.

| AC | Mevcut yerel kanıt | Kalan |
|---|---|---|
| 01–02 | native metadata, scope, manual clipboard/preview, DOM | gerçek Edge |
| 03–04 | ayrı opt-in/default-off, local lifecycle and synthetic proof | desteklenen izinli sağlayıcı yolu ve gerçek sonuç; BLOCKED |
| 05 | adaptör arıza sözleşmesi PASS | mevcut PASS korunur |
| 06–07 | native tab/power mock, ownership/readback/release | gerçek Edge/Windows |
| 08–10 | strict response/delivery lifecycle, durable counter, no repeat | gerçek izinli mekanizma/saha; fixture kanıtı değil |
| 11 | single alarm, independent waits, synthetic gaps, scheduler correction | yeni regression ve native alarm/uzun süre saha |
| 12–13 | restart/pause, watchdog, bounded diagnostics, 1/2/10 ve 100/500 sentetik ölçüm | gerçek kesinti/CPU/RAM |
| 14 | policy OR, safe integer, strict elapsed and typed limits fixture | gerçek zaman/uzunluk tetik bağlantısı yok; kanonik açık |
| 15 | tek master/sayaç, 101 sentetik aktarım | mevcut PASS korunur |
| 16–20 | manual handoff, scope, durable transaction/recovery, fixture-only auto | gerçek manuel saha ve izinli otomatik mekanizma |

## Somut kusur T07-11

Kök neden: local-scheduler.js aynı deadline için bellekte scheduled tutulduğunda native alarmın varlığını kontrol etmiyor. Browser alarmı kaldırılır/değişirse sonraki normal sync aynı deadline için create çağırmıyor. Mevcut normal sync'te yalnız yeniden kullanım durumunda desteklenen alarms.get ile exact isim, finite time, mevcut scheduled toleransı ve one-shot kontrolü; kayıp/yanlış alarm varsa tek create. Native read hatası mevcut fail-closed/diagnostic yoluna gider. Idle polling, timer, izin veya dispatch/lease değişikliği yok. Eski get olmayan fixture davranışı korunur. İki regresyon eklendi: kayıp/yanlış/periyodik alarm, read failure. Yeni CI gereklidir. Önceki RC.8 ayrı sabit dağıtım olarak kalır. Non-UI pin yalnız incelenen scheduler hash'i için güncellendi; diğer hash ve eşikler aynı.

RC.8 kanonik 35/73, T07 2/20, 7/12 paket; yeni main kabulü yeni CI ve dağıtım kanıtına bağlı. RELEASE_READY=false. Yeni gerçek sağlayıcı yetkisi varsayılmaz.

Cross-check: native alarms may adjust requested scheduling time or fire later (Chrome alarms API documentation https://developer.chrome.com/docs/extensions/reference/api/alarms). Store requested and native timestamps separately; verify one-shot readback after create, accept null/absent period; do not repeatedly reschedule valid adjusted alarm. Two additional regressions for adjusted timestamps and missing post-create readback. No new polling or permissions. Four new test groups total; exact source CI pending.

## Exact CI result and source/delivery distinction

T07-11 exact source `74bfd4022379316534d9459c9ad14293be113e9a` / [CI 53346967333](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53346967333), job 165212462366 SUCCESS; 268/268, fail/skip 0. Four added alarm regressions PASS: missing/replaced native alarm, native read failure, browser-adjusted timestamp, lost post-create readback. Chromium DOM, service perf, R09 scope and package reference PASS. R09 100/500 review=[]; R10 500 review=[] (clearSearch p95 35.9→35.7ms), 100 review=[idleCPU] (0→0.666%, 20ms aggregate: browser 10ms, renderer 10ms; page script/layout/recalc 0; 10s diagnostic 5.192→5.493%, mostly browser/network; stable 10→10, all resource samples valid). Scheduler is not instantiated by the UI benchmark fixture, no UI source delta; no demonstrated production UI CPU defect. Keep exact short-window review flag visible, do not relax threshold or claim a fresh all-clear; repeat only on next meaningful candidate validation. ZIP_REFERENCE 41 files/365958 source B/120150 ZIP B/SHA-256 799ce3eac619381ea9c4f521defab98e32aa9b462eff9d5667699be08482cefb (not distributed). RC.8 remains immutable, 35/73 and 7/12 for that delivered candidate. Current changed main: T11-01–03 reopened pending review, exact-source packaging and delivery, 32/73 (%43.84), 6/12; prior T10 local scope/quality evidence preserved for narrow scheduler change and verified regressions. T07 remains 2/20 (16 IN_PROGRESS, 2 BLOCKED); local T07-11 regression PASS, native F open. No added dispatch, permission, polling or provider authority. RELEASE_READY=false.

## T07-18 — scope ambiguity correction

T07-18 manual handoff scope review: reserve and transfer previously accepted a matching source view even when a second view of the same identity contradicted its scope; candidate duplicate conflicts were not checked. Existing native discovery now vetoes contradictory source/candidate routes (including loading/suspended hints, veto only), before durable handoff. Same-scope duplicates and deliberately closed source remain supported, no extra browser scan or native action. Two regression groups verify no mutation on rejection, successful explicit retry, unchanged total and paused single master. Ordinary duplicate reconciliation unchanged. CI pending; no new live authority, permissions, or F acceptance. RC.8 fixed, current 32/73.

CI 53349176119/job 165219434847 failed one existing regression: candidate navigation detected by the new discovery veto before the final exact target comparison, changing IDENTITY_CHANGED to ROLLOVER_SCOPE_MISMATCH. Preserve existing error precedence: final selected target comparison first, then duplicate scope veto before durable transfer. No guard removed; no test weakened. New CI required.

## T07-18 exact CI acceptance

T07-18 exact source bd0666ba9568d8ea1e6d4cd2bab535c0e6253e7e, CI 53349278140/job 165219754601 SUCCESS, 270/270 tests, fail/skip 0, both new scope regressions and prior exact target-change error contract PASS. Chromium DOM/service perf/R09 and R10 100/500 review=[]; all resource samples valid; 100 short idle CPU 0→0.333%, 500 0.333→0%; no recurrent 100 idle flag. ZIP_REFERENCE 41 files/366394 source B/120258 ZIP B/SHA-256 de465ab7d6bb941e1a7e180e2a43932c0afc221eeeae73409d959c056a034c6c. Local regression accepted; T07 F/provider gates unchanged. Exact RC.9 pinned, RC.8 immutable. T11-01 PASS, T11-02/03 pending actual package verification; 33/73, 6/12.

## RC.9 delivery

RC.9 delivery: package CI 53349707869/job 165221148181 SUCCESS, [artifact 18486940700](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53349707869/artifacts/18486940700), expires 2027-04-02 19:55:03 UTC. Downloaded actual outer ZIP 121311 B SHA-256 d2635b4763bc0b734e51744fcec14f2a62e301877aac8c6f47d08b7b45f24611; inner ZIP 120258 B SHA-256 de465ab7d6bb941e1a7e180e2a43932c0afc221eeeae73409d959c056a034c6c. Both CRC PASS; BUILD.json/SHA256SUMS, exact outer inventory, manifest refs and 41 unique source paths PASS, 366394 source bytes; independently calculated 41/41 Git blob SHA-1 match pinned bd0666ba9568d8ea1e6d4cd2bab535c0e6253e7e (mode 100644). T11-01–03 PASS, 35/73 (%47.95), 7/12 packages. T07 2/20 exact (16 IN_PROGRESS, 2 BLOCKED); native F/provider gates unchanged. UI %92; RELEASE_READY=false. RC.8 immutable, RC.9 current field candidate.
