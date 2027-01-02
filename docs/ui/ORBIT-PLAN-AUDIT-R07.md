# ORBIT iş planı — 7 denetim turu (R07)

02.01.2027 · Kullanıcı ORBIT Signature R12 tasarım yönünü onayladı ve 7 plan denetimi + GitHub kaydı istedi. Kaynak/uygulama değişikliği yok. Önceki 5 + 7 tasarım ve 7 palet incelemesi konsept aşaması; aşağıdaki yedi tur iş planının ayrı risk denetimleridir.

| Tur | Bulgu | Nihai revizyon |
|---:|---|---|
| 1 — Başlangıç ve kapsam | R09 dokümanında eski RC.3/194 referansı ve README RC.6 güncel gibi; 5.3.0 kaynak kimliği ve mevcut FIELD-RC7 düzeltmesi önemli. | Mevcut 3ea6d60, 259/259 CI, ZIP_REFERENCE, RC.7 ayrı tarihsel paket, 174 ID/64 bind/346 locale key satırı; ORBIT R10 aktif, R09 tarihsel görsel referans. |
| 2 — Bağımlılık ve teslim | UI-01–12 ile T01–12 karışabilir; saha beklerken yerel çalışma kilitlenmemeli. | 12 UI alt paket, 100% ağırlık, acyclic topolojik sıra; G0–G4, UI-12 L/F ayrımı, kullanıcı görsel onayı; ürün kabul sayacı ayrı. |
| 3 — İşlev ve güvenlik | Premium yeniden çizimde kaybolan kontrol, gizli seçim, aktif komutun değişmesi ve stop riski. | ID/event/message/state/locale envanteri; önceki FIELD-RC7 davranışı, tek global stop, immutable snapshot, future variant, onay/backup/devir, mevcut native izin. Korunan source/manifest/IPC/storage eşitliği; scope dışı kusur ayrı. |
| 4 — Görsel kalite ve marka | Büyük kart/rozet, sahte canlılık, öznel puan ve eski 5.3.0 sabit genişliği. | Obsidian Sapphire token sistemi, marka/ikon kökeni, 7 kriterli görsel PASS/REWORK, aynı sentetik veriyle screenshot karşılaştırması, kullanıcı onayı; istatistik/agent/API yok. |
| 5 — Renk ve erişilebilirlik | Light #77869A seçili #DCE7F6 üzerinde 2.9684:1, 3:1 altında. Önceki 18 örnek tüm yüzeyleri kapsamıyordu. | Light border #718096; iki tema × 51 gerçek rol/yüzey çifti (102/102). Hover/focus/pressed/disabled/gradient compositing ve OS ayrı; 200% reflow, popup intrinsic, forced colors, keyboard, TR/EN. |
| 6 — Performans ve ölçüm | Önceki R08 benchmark güncel ORBIT başlangıcı değil; “regresyon yok” tek başına ölçülemez. | Aynı runner/100–500/30 warm/5 cold, tetik eşikleri ve tek tekrar; ZIP <=129676 B hedef, no deps/permissions/polling. R09 koruma kapısı korunur, gereksiz CI/ara RC yok. |
| 7 — Kabul, geçiş ve geri dönüş | Plan onayı uygulama kabulü sanılabilir; 35/73 mevcut kaynak kanıtı, yeni tasarım değil. | Kanonik 73 AC/12 T sabit, plan 0% OPEN; ilk source değişiminde altı kaynak/paket AC yeniden açılır; gerçek paket hash ve F ayrı. README/kanonik pointer, tarihsel R09 ve RC.7 korunur. No source edits, RELEASE_READY=false. |

## Hesaplanan kontrast matrisi

WCAG sRGB bağıl luminance, (Lmax+.05)/(Lmin+.05); normal text 4.5, border/focus 3.0. 5 yüzey (canvas/surface/raised/selected/input) üzerinde 10 rol + accentText/accent, tema başına 51. Aşağıda her rol için en düşük oran; PASS tam değerle, tablo 2 ondalık. Önceki renk önerisinin rakamları yerine hesaplanan bu token matrisi bağlayıcı.

| Rol | Koyu minimum | Açık minimum | Eşik |
|---|---:|---:|---:|
| text | 12.29 | 12.85 | 4.5 |
| secondary | 7.35 | 6.02 | 4.5 |
| muted | 5.21 | 4.79 | 4.5 |
| accent | 7.95 | 5.43 | 4.5 |
| brand | 7.08 | 5.13 | 4.5 |
| success | 7.87 | 5.29 | 4.5 |
| warning | 8.33 | 5.42 | 4.5 |
| danger | 7.47 | 5.60 | 4.5 |
| border | 3.39 | 3.21 | 3.0 |
| focus | 7.95 | 5.43 | 3.0 |
| accentText | 11.18 | 6.79 | 4.5 |
Sonuç 102/102 PASS. Palette düzeyi hesap, tam uygulama WCAG beyanı değil.

Yapısal denetim: 12 benzersiz UI paketi, 100 ağırlık, 0 döngü/ileri önkoşul; 73 benzersiz kanonik AC ve PASS 35 / IN_PROGRESS 34 / BLOCKED 2 / OPEN 2 korunur. 7 tur risk incelemesi, 7 bağımsız CI değildir. Kaynak ve test değişmedi, mevcut CI yeniden kullanılacak. Uygulama, görsel prototip, gerçek Edge ve sağlayıcı uygunluğu açık.
