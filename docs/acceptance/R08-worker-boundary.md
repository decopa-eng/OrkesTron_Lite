# R08 — İlk kaynak teslimatı: worker sınırı ve arka plan

2027-01-02 · OLP-001-R08 · kaynak `ab6a1b87055f52caa628d973feebdcf36fbe0c96`.

- P0-02: explicit initial arm etkin sekme gerektirir. Sonraki auto send yalnız aynı immutable tab/document/turn/user/master binding ve taze grant ile arka plana geçmiş hedefte çalışabilir. Confirmed başlangıç ve final grant etkin sekme ister. Browser focus/activate/refresh veya başka sekmeye fallback yok. Belge değişikliği, izin, taslak, belirsizlik ve stop kontrolleri korunur. Gerçek Edge arka plan davranışı henüz doğrulanmadı.
- P0-01: `worker-boundary.js` yalnız pozitif doğrulanmış count, WAITING/READY, exact master/limit/delay/scope, browser session metadata ve taze saat sınırı için journal hazırlar. Prompt/çıktı/geçmiş veya in-flight grant içermez. Checked save, exact single-use consume, revoke, malformed/readback failure latch. Browser-session clock hazırlığı. **Henüz üretimde recovery veya journal storage bağlantısı yok**; normal worker recreation mevcut güvenli pause davranışını korur. Sonraki uygulama aşamasında checkpoint/scheduler/protection ve stop/revoke ordering birlikte doğrulanmalı.
- [Foundation CI #61](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53228393885), job 164835380744: 164/164 PASS, fail/skip 0, Chromium DOM, performans ve deterministik ZIP PASS. 5 yeni grup, önceki 159 korunur. Test ZIP 41 dosya, 288501 kaynak bayt, 97970 ZIP bayt, SHA-256 `d10ca1e711dc19923f4242e681ae1fe160bd8a1634f5cee0674ba4eefdaefec7`. Bellek içi test ZIP, yeni dağıtım değil. Linux Node v24.24.0, 100 kayıt/30 liste, 30 okuma, mean 1.194 ms; gerçek Edge kaynak ölçümü değildir.
- Yazılı yetki henüz görülmedi, confirmed/auto varsayılan kapalı, otomatik devir üretimde bağlı değil. Gerçek saha yok. Yeni izin/bağımlılık yok. RC.2 değiştirilmedi.

39/73 kesin AC, 7/12 paket. RELEASE_READY=false.
