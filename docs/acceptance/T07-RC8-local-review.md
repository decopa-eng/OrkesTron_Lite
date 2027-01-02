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
