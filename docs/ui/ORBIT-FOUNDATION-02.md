# ORBIT Foundation 02 — Görsel karşılaştırma ve raster marka

02.01.2027 · başlangıç `3e234fad1ecf5c2ccde4289e28751578e155bab9`. CI 53321337907/job 165130597100 SUCCESS: 259/259, fail/skip 0; DOM/layout/perf/package/R09 PASS, computed contrast 104/104; ZIP_REFERENCE 41 files/341723 source B/113409 ZIP B, SHA-256 615e31250a5849ba1a6e60812ff3f56aae7f3d9df1c20f53b2fd99cfbb2abd5f; manifest/non-UI scope PASS.

## Gerçek sentetik ekran kanıtı

- Baseline 53316547129 artifact 18473077000, SHA-256 7c952233c39a53f3fb6f7352c32c861a353450a8d4d805862029dc85ad8841bd; Foundation 53321337907 artifact 18475570482, SHA-256 d6c693404057b8ea1d0692c0cad107c2a46dde2579f89b6404c0d04dda6eca5a. İkisi indirildi, dış hash eşleşti, ZIP CRC PASS ve REPORT.json okundu; altı eşleşen PNG her iki kaynakta açıldı ve karşılaştırıldı. 320 dark/light, 420 popup, 1200 sessions/commands/settings light; gerçek Edge değil.
- Yeni renk/marka dili ayrışıyor, fakat 320 panelde OrkesTron sözcüğü ortadan kırılıyor. Foundation clearance 164 px (320×900 scale1), 253 px (320×440 scale2); baseline 114/172. Stop erişilebilir PASS olsa da görsel yoğunluk REWORK. Dar panelde brand flex basis rem, 26/30 px mark, title normal wrapping, kompakt stop/selection ve native CSS button görünümü düzenlendi. 3 mevcut scroll-stop sahnesine gerçek Range word-line ve word-fit assert eklendi. Henüz yeni browser sonucu yok.
- R09 perf karşılaştırması eski R09 baseline'a göre review=[]; Foundation 100 kayıt initial median 110.2ms, 500 kayıt 156.0ms. R10 aynı kaynak baseline karşılaştırması UI-12 açık. İlk Foundation ZIP CI referansı 113409 B, önceki 112762 B'ye göre +647 B (%0.57). Bu yeni değişikliklerin paket boyutu değildir.

## Raster marka

Header işaretinin özgün yerel geometrisinden deterministik 4× supersampled RGBA raster oluşturuldu; 16px optik varyant çizgi/nod kalınlaştırır, iç detay sadeleşir. 16/32/128 tasarım kanıtı yalnız docs/ui/brand; üretimde sadece mevcut src/ui/icon48.png yolu yenilendi (9332 B, önceki dosyayla aynı byte sayısı); manifest ve notification path değişmedi. Yeni üçüncü taraf asset veya kütüphane yok. 48/128 görüntü çözümlemesi incelendi. Tüm rasterlar için reproducibility, header/dimension, zlib/pixel ve mevcut manifest yol testi eklendi; yeni Node CI açık. 16/32 optik ve light/dark gerçek toolbar, ortak SVG ikon ailesi UI-02 açık.

## Durum

UI-01 baseline ID/handler/API/state/locale envanteri ve altı ekranın referans karşılaştırması tamamlandı (5%). UI-02/03/04 kısmi, UI-05 freeze ve kullanıcı görsel kabulü açık. Önceki CI kanıtı bu yeni commit için PASS değildir. 29/73, 6/12; yeni izin/deps, JS davranış, manifest veya non-UI değişikliği yok. RC.7 eski. RELEASE_READY=false.

**CI readback:** CI 53322357830/job 165133822444 SUCCESS, 260/260, fail/skip 0; Chromium, performance, package, R09 scope PASS; ZIP_REFERENCE 41 files, 342177 source B, 114306 ZIP B, SHA-256 2263fab312f8c734c75901974d77d5f83fb4d8466818bc7f0243f31c0fc70ad5. Artifact 18475079990 hash/CRC, 104 contrast and 3/3 brand/stop PASS.
