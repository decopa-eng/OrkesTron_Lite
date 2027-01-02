# R09 — UI uygulama iş planı (OLP-001-R09)

2027-01-02 · Precision Graphite V2.0 · Kullanıcı onaylı. Kanonik AC durumları yalnız WORK_PLAN.md. UI-01–12 sıralama kimliği; 12 mevcut T paketi ve 73 AC değişmez. Yerel UI işi R08 canlı engellerinden bağımsız, gerçek canlı yetki ve nihai ürün yayını ayrı.

## Başlangıç ve çalışma sınırı

- HEAD de6d55b2af25c32da9a37d7213c67016569d109e; en son CI kaynak 45469ecce8acacebbff940fa1d98a665b3ecf054, 194/194, fail/skip 0, Chromium DOM/perf/ZIP PASS (run 53233749025, job 164852680339).
- Dağıtım RC.3 farklı sabit kaynak db8472c7c2752e3c739a85e3cfd8a718f6d5d29f, iç SHA-256 9351b90e80c5f1677df81693e3aec6639b5c77689f3098987b6ca44557945b6a. Önceki F01–F06 RC.1 saha kanıtı. Hiçbiri R09 yeni UI PASS değildir.
- Girişte manifest, src/core, src/services, src/adapters, src/prompts, background, message schema ve test kanıtını sabitle. UI dışında değişiklik gerektiren somut kusuru ayrı kaydet; kullanıcı onayı gereken kapsam genişlemesini uygulama. No new permissions/dependencies/schema; eski deneysel gate ve güvenlik kuralları değişmez.
- Tasarım standardı ve başlangıç envanteri: [V2.0](PRECISION-GRAPHITE-V2.md), [DOM](R09-UI-INVENTORY.md). İlk HTML/CSS/JS kabuk ve fixture değişikliği eklendi; CI henüz doğrulanmadı. 10 önceki PASS yeni kapsam nedeniyle tekrar açık; 29/73, 6/12 kesin kabul. UI alt adımlarının yüzdesi ürün kabul oranı değildir.

## İş sırası ve teslimatlar

| Adım | Bağımlılık | Mevcut AC bağlantısı | Teslimat ve yerel çıkış koşulu | Durum |
|---|---|---|---|---|
| UI-01 | — | T08-01–07, T10-01/03 | Mevcut 125 DOM id ve 51 doğrudan bind envanteri; dinamik id, event, message, state, permission, locale, mevcut fixture ve hedef görünüm eşleme. Her işlevin sahibi, eski→yeni ID/selector ve senaryo; kayıp/çakışma sıfır. Başlangıç ID, doğrudan/döngü/dinamik event ve literal API envanteri eklendi; kaynak sınırı korundu, CI 53241160195 PASS; mevcut DOM/event/API sözleşmesi ve regresyon doğrulandı; yeni kontrol eşlemeleri envantere eklenir. | PASS |
| UI-02 | 01 | T09-04/05, T10-01/02 | CSS semantik token, ortak bileşen, sistem/açık/koyu, forced-colors, font ölçek, reduced-motion, yerel ikon kökeni; renk çiftleri ve focus hesap/fixture. İlk semantik token/CSS uygulaması eklendi; gerçek durum ve ölçek doğrulaması açık. | IN_PROGRESS |
| UI-03 | 01,02 | T08-01/05/06, T09-01/05 | Tek ortak kabuk, 3 çalışma alanı, global stop ve kritik hata her görünümde; hidden/focus, back, popup/sidebar/standalone, current action context; görünüm geçişinde hiçbir dış eylem yok. İlk üç alanlı kabuk ve nav fixture CI 53241160195 PASS; UI-04/05 ile dar/geniş master-detail ve odak yönetimi eklendi, CI 53241542675 PASS; dar/geniş ve gezinme yerel fixture doğrulandı, kapsamlı erişilebilirlik UI-10'da. | IN_PROGRESS |
| UI-04 | 03 | T07-01, T08-02/03 | Liste/filtre/arama/tür/scope/duplicate, seçim modu ve görünür batch, doğru aktif hedef, boş/yükleme/hata, uzun başlık, focus/scroll; kaynak olmayan sentetik veri. İlk durum filtreleri/selection mode/boş sonuç ve wrong-scope/halted durum gösterimi eklendi; CI 53241542675 PASS; kapsamlı klavye/odak ve gerçek saha açık. | IN_PROGRESS |
| UI-05 | 04 | T07-02, T08-01/04/05/06/07 | Ayrıntı durum matrisi, tek primary, tam preview, devam/kapanış, sayaç/segment ve snapshot, sohbete özel ayar, native focus, manual clipboard, yanlış scope/paused/offline/halted/blocked; stop güvenli. Dar liste/ayrıntı ve geniş master-detail, phase bazlı bir primary ve görünür eylemler eklendi; CI 53241542675 PASS; tam önizleme/ayrıntı iyileştirmesi ve saha açık. | IN_PROGRESS |
| UI-06 | 03 | T04-01–04, T08-04 | Kütüphane tüm 10 hazır ve kişisel işlev, favori/recent/default, düzenleme/undo/silme teyidi ve tam Unicode/CRLF metin; mevcut API ve revizyon; kullanıcı metni korunur. İlk ayrı kütüphane, arama/filtre, editor identity, taslak ve revizyon kontrolü; CI 53241929936 PASS, gerçek saha ve kapsamlı erişilebilirlik açık. | IN_PROGRESS |
| UI-07 | 06 | T05-01–03, T08-04 | Oluşturucu tüm seçim/ilkeler/ek metin/uyarı/preview/copy/save/reset; deterministik ve taslak korunur; yeni sağlayıcı çağrısı yok. İlk ayrı oluşturucu, anında stale preview iptali ve uzunluk/validasyon; CI 53241929936 PASS, gerçek saha ve kapsamlı erişilebilirlik açık. | IN_PROGRESS |
| UI-08 | 03,05 | T03-01–06, T07-06/07/13, T08-03/04/07, T09-03/04 | Ayarlar kategorileri: varsayılan, devir, görünüm, bildirim, koruma, backup, diagnostic, gate; yalnız mevcut API yetkisi, izin jesti, auto-save/readback, backup token/özet/teyit, kapalı özellik durumu. Altı kategori, gerçek varsayılan özeti ve mevcut kayıt yoluna geçiş, koruma ayrımı, backup token iptali ve diagnostic status seri işleme eklendi; CI 53242218655 PASS; gerçek saha açık. | IN_PROGRESS |
| UI-09 | 04,05,06,07,08 | T06-03–05, T07-02/05/06/07/16–20, T08-05/06/07, T09-02/03, T10-02 | Ortak error/notice/focus/aria, devir üç teyit, stale preview ve epoch, iki UI, busy/stop, permission deny/revoke, yanlış scope, offline/kota/unknown; güvenlik regresyonu. Otomatik yeni provider yolu yok. İlk stop pending/failed/verified ve stale refresh bariyeri, backup metin/epoch denetimi ve geciken cevap fixture eklendi; CI 53242745778 PASS, iki gerçek UI ve saha kanıtı açık. | IN_PROGRESS |
| UI-10 | 09 | T09-01/04/05, T10-04 | Responsive 320/360/480/768/1200 CSS px + 280 best effort, dar yükseklik, 200% metin, tema/dil/kompakt/forced-colors/reduced-motion, keyboard/readable focus, tüm alanlar ve etkileşim bütçesi; yerel görsel kanıt. İlk skip/focus, sticky header, 24px checkbox ve forced-colors cascade düzeltmesi; 66 risk bazlı layout senaryosu CI 53243178546 PASS; gerçek OS forced-colors/ekran okuyucu ve görsel kabul açık. | IN_PROGRESS |
| UI-11 | 10 | T10-01–05, T11-01 | Kapsam diff, izin/schema/dep kontrolü, 194 baseline davranışı + yeni UI testleri, Chromium DOM, perf/ZIP, 0 kritik/yüksek, sentetik screenshot/görsel değerlendirme, kanıt kaynak SHA. Yeni aday önkoşulu. CI 53243178546: 196/196 + DOM + 66 layout + ZIP PASS; 35 korunan üretim dosyası diff eşit. Aynı Chromium runner'da sabit R08 tabanı ve R09 için 100/500 gerçek UI ölçüm fixture/kapısı eklendi; CI 53243553640 PASS, iki yükte review=[]; T10-01 yeniden PASS. İki görünüm sentetik stop/stale-copy CI 53243853579 PASS; T10-03 yeniden PASS. Geciken yerel hazırlama ve literal HTML güvenliği CI 53244189333 PASS; T10-02 yeniden PASS. Son yerel CI 53245035309 PASS, 28 kontrast/Tab/Enter/media ve 5 PNG indirildi/hash/CRC/görsel incelendi. Kaydırmada stop görünürlüğü ve geniş liste ayrıntısı CI 53245462453 PASS; 3/3 scroll-stop ve son satır ayrıntısı, 28/28 kontrast, 66/66 layout; artifact 18444875462 hash/CRC ve beş PNG görsel readback PASS. Kalan günlük akışlar CI 53246099081 PASS, 16 UX kayıt alanı bütçeleri sağlandı; 196/196, scope, perf, layout, a11y ve önceki görsel readback. Üretim kaynakları son görsel kanıt ile aynı. Yerel S/U/I kapısı PASS, F/Edge ayrı. | PASS |
| UI-12 | 11 | T11-01–03, T12-01/02/04/05/06 | Sabit geliştirme RC, gerçek artifact/hash/CRC/allowlist indirme, kurulum/rollback, tek etkilenen D01–D04+UI saha, 100/150/200 DPI, gerçek clipboard/Edge/klavye; kullanıcı görsel kabulü. Yerel RC teslimi ayrı F; canlı ve nihai ürün kapıları ayrı. RC.4 kaynak 33c0e890, CI 53246099081 PASS; pinned paketleme 53246383434 PASS, artifact 18445480233 indirildi, dış/iç hash/CRC ve 41 dosya doğrulandı; kurulum/rollback ve tek saha protokolü hazır. Yerel RC teslimi tamam; gerçek F açık. | IN_PROGRESS |

UI-06 ve UI-08 hazırlık işleri bağımsız; tek ajan, eşzamanlı çalışma çakışmasız. UI-12 saha, yerel gate'i bekler; T12-03/05/06 canlı koşulları UI-12'nin manuel saha başlangıcını engellemez ve UI-12 ile PASS olmaz. UI-01–11 yerel olarak yapılabilir; UI-12 fiziksel kanıt ve kullanıcı erişimi gerektirir. UI-01 başlangıç envanteri yapılması tüm eşlemelerin tamamlandığı anlamına gelmez.

## 5 günlük akış ve diğer kabul ölçümleri

| Başlangıç | Eylem | Bütçe (temel etkileşim) |
|---|---|---:|
| Geçerli preview ile seçili IDLE | Başlat | 1 |
| Seçili READY manual | Kopyala | 1 |
| Oturumlar listesi, geçerli READY manual | Ayrıntı aç + kopyala | 2 |
| Seçili etkin | Duraklat | 1 |
| Herhangi ekran, busy dahil | Tümünü durdur | 1 |
| Listede doğru hedef görünür | İlgili sekmeye geç | 1 |
| Seçili ayrıntıda kayıtlı hazır komut | Değiştir | 2 |
| Yeni sohbet / varsayılan hazır | Yapılandır | 3 |
| Seçilmiş görünür hedefler / geçerli kaynak | Toplu ayar uygula | 3 |
| Her ekran | Komutlar/Ayarlar'a geç | 1 |
| Her ekran | Komutlar→Oluşturucu | 2 |
| Oturum ayrıntısı | Sohbete özel ayar | 2 |
| Kritik hata görünür | Neden/çözüm | 1 |

Gerekli güvenlik onayı, yazılan serbest metin ve bekleme ayrı kaydedilir; bütçeyi sağlamak için önizleme, devir teyidi, backup onayı veya izin jesti kaldırılmaz. Yalnız desteklenen durumlar. Açık hata ve işlem başarısı gerçek servis cevabı; geçersiz/desteklenmeyen işlemde UI kapalı/uyarı.

## Doğrulama ekonomisi ve ölçüm

- UI-01 statik envanter; UI-02 renk matematiği, token kontrolü; UI-03–10 ilgili model/DOM fixture. Mevcut tests/ui-browser.mjs ve tests/fixtures/ui-browser.js genişletilir; eski davranışı silmek/skip etmek yok. Değişen selector'lar eşdeğer davranış kanıtıyla güncellenir. Her CSS değişikliğinde tüm CI değil, anlamlı bütünleşik kaynak grubu; mevcut path-filter CI kaynak push'larında otomatik çalışır, tekrar dispatch yok. UI-11 tam npm test + node tests/ui-browser.mjs + node --expose-gc tests/performance.mjs + python3 tests/package-size.py. 194 sayı referans; test sayısı tek başına eşdeğerlik kanıtı değildir. Test ortamı ücretsiz standard runner; gerekirse yalnız dev-only yerel browser ölçüm aracı, yeni üretim bağımlılığı yok.
- Ölçüm matrisinde 320/360/480/768/1200 CSS px, 280 best-effort; 320 dar yükseklik/200% metin ayrı, tema light/dark/system, TR/EN, compact, forced-colors ve reduced-motion. Kombinasyonları risk bazlı seç; bütün Kartezyen çarpımı gereksiz. 0 yatay taşma, gerekli kontrol kırpılma/odak kaybı, 0 eksik çeviri, klavye/aria kontrol. Contrast normal >=4.5, büyük ve gerekli kontrol >=3. Kritik güvenlik/erişilebilirlik kusuru yok. WCAG 2.2 AA hedef, tam audit olmadan uyumluluk beyanı yok.
- Performans: önceki 45469ec ile aynı Node/Chromium/OS ve cihazda aynı senaryo. 100 ve 500 sentetik kayıt, 30 warm ölçüm (ilk yükleme ayrı en az 5), median/p95; liste açma, arama, filtre, detay geçişi, olaylı refresh. UI main-thread ölçümü, CPU/RAM aynı idle/active süre/koşul, ZIP ve bundle bayt; gürültü varsa bir kontrollü tekrar. Yeni sürekli polling/network/keepalive, listener birikimi 0. Önerilen inceleme eşikleri (ürün vaat değil): UI p95 >max(100ms, baseline*1.2), ilk yük median >baseline*1.2, aynı ortam idle CPU/RAM >baseline*1.15 ve ölçüm belirsizliği üstünde, ZIP >baseline*1.2 -> kök neden, düzeltme veya belgeli gerekçe/karar; güvenlik/işlev azaltılmaz. Gerçek Edge OS ölçümü F, Linux fixture ikame değildir. Uygun ölçüm yoksa NOT_TESTED.
- Yerel görsel kanıt: gerçek browser fixture sentetik sohbetler, tema/dar/geniş/empty/error/paused/devir/long title; screenshot alınabilen araç varsa kayıt ve görsel inceleme; yoksa NOT_TESTED ve Edge F'de. Kullanıcının gerçek başlık/metni/hesap/backup depoya konmaz. 0 dış kaynak/izin/dep değişikliği. Statik tasarım onayı ≠ implementasyon, DOM PASS ≠ gerçek F.
- UI-11 exit: tüm zorunlu yerel S/U/I ve etkilenen eski davranışlar PASS, açık kritik/yüksek yerel hata yok. UI-12 için gerçek pinned RC/source/hash; RC.3 silinmez. Önceki RC.3 D01–D04 protokolü kendi hash'iyle korunur; yeni adaya değişen kontroller ve UI görünüm/işlem ölçümleri birleştirilir, eski kullanıcı kanıtları tekrar gerekmedikçe istenmez. 24 saat nihai uygun adayda, gerçek kota/uzunluk zorlanmaz. UI yerel teslimi ve bağımsız manuel F açık canlı engelden ayrılır.
- Son ürün RELEASE_READY ancak 73/73 ve 12/12, tüm zorunlu F, gerçek ZIP ve yayın yetkisi. R09 UI tamamlanması otomatik recovery/rollover veya sağlayıcı uygunluğunu kapatmaz.

## Sonraki ajanın ilk adımı

WORK_PLAN.md + bu dosya + tasarım + envanteri oku. HEAD ve diff doğrula; UI-01 kalan dinamik binding/message/state/locale eşlemesini bitir. UI-02/03 ile ilk görünür kabuğu küçük ama anlamlı bütünleşik dilimde yap; mevcut IDs/handler ve güvenlik semantiğini koru. Sadece gerekirse yeni dosya. Her tur gerçek değişiklik, kanıt, açık engel; plan durumu kanonik AC'de. Yeni kod yokken CI veya RC üretme.
