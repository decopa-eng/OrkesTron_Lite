# Precision Graphite V2.0 — Onaylı UI/UX standardı

> **R10 geçiş notu (2027-01-02):** Bu R09 belgesi tarihsel görsel plan/kanıttır. Aktif ORBIT planı [ORBIT-UI-WORK-PLAN.md](ORBIT-UI-WORK-PLAN.md), tasarım [ORBIT-SIGNATURE-R12.md](ORBIT-SIGNATURE-R12.md). R09 işlevsel ve güvenlik/erişilebilirlik gereksinimleri korunur; çelişen görsel standartlar ORBIT ile değişir. Kanonik AC WORK_PLAN.md.

2027-01-02 · OLP-001-R09 · Tasarım/gereksinim; uygulanmış ürün değil.

## Amaç ve kapsam

Fluent 2'nin tutarlı bileşenleri, Linear'ın sade hiyerarşisi ve VS Code'un yan panel yaklaşımından esinlenen özgün yerel kontrol merkezi. Mevcut sorun: bütün işlevlerin uzun tek forma yığılması, eşit ağırlıklı çerçeveler, uzun etiketler, iç içe kaydırma, sabit 560px gövde ve gereksiz pasif kontroller. Büyük kartlar, gösteriş, dış görsel/font/CDN, istatistik ekranı, zorunlu sihirbaz veya yeni ürün modu yok.

Tek uygulama kabuğu (popup, native yan panel, ayrı sayfa aynı HTML/JS/CSS), üç çalışma alanı:
- Oturumlar: kompakt liste, arama/filtre, seçim modu, ayrıntı, sohbete özel ayar, manuel devir, müdahale.
- Komutlar: 10 özgün OP-01–10, TR/EN, kişisel CRUD/undo, favori/recent/default, tam önizleme, devam/kapanış, dinamik oluşturucu (görev/derinlik/rapor/ilkeler/ek metin, doğrulama, reset, kopyala/kaydet).
- Ayarlar: genel varsayılanlar, genel devir, tema/dil/ölçek/kompakt, güç ve bildirim, deneysel özellikler/izin durumu, tanılama, yedekleme. Yeni servis endpoint'i varsayılmaz; desteklenmeyen genel ayar, mevcut seçili sohbetten varsayılan yapma yolu ile erişilir; mevcut sözleşmeyi genişletmek gerekirse önce etki analizi.
- Ortak üst başlık: ürün adı, görünüm/fallback açma (yalnız uygun bağlamda), acil durdurma ve kalıcı kritik durum. Stop tek eylem, busy/filtre/nav/hata sırasında da erişilebilir; gerçek işlem sonucu gösterilir, sahte başarı yok. Tasarım prototipi örnek verisi ürün verisi değildir.

## Yerleşim ve davranış

| Kullanılabilir CSS genişliği | Yerleşim |
|---|---|
| <320 | Güvenli daralma; kritik kontrol erişilebilir, satır yeniden akar |
| 320–479 | Tek sütun; liste veya ayrıntı, açık geri dönüş |
| 480–767 | Geniş tek sütun, aynı akış |
| >=768 | Liste ve ayrıntı yan yana, içerik gerçek genişliğe göre |
| >=1200 | Ölçülü içerik genişliği; gereksiz boşluk/uzun satır yok |

Eşikler tasarım varsayımı; gerçek Edge sınırlarını zorla değiştirme. Birincil kaydırma bölgesi dar görünümde bir tane; geniş master-detail'de iki bağımsız eş düzeyli bölge kullanılabilir, iç içe zorunlu kaydırma yok. Uzun tam komut metni açık önizlemede okunur/kopyalanır; kontrollü metin alanı kaydırması istisna. Sabit header/nav focus'u örtmez, dar yükseklikte akışa döner. Başlık uzun olabilir, tam metne klavye ile erişilir. Tarayıcıya veya ChatGPT DOM'una UI eklenmez.

Liste satırı: tür (normal/proje/belirsiz), gerçek oturum durumu, başlık, favori, doğrulanmış sayaç (oturum varsa), erişilebilir detay ve tek işlemle sekmeye geç. Sıra müdahale > etkin > duraklatılmış > favori > diğer > bilinmeyen; kararlı bağlayıcı. Aynı chatKey grubu tek master; uygun kapsam, sonra etkin görünüm; uyumsuz scope hazır değildir, bilinmeyen ayrı. Filtreler Tümü/Etkin veya Hazır (etiket gerçek phase tanımına uygun)/Müdahale/Favoriler; arama ile birlikte. Aktif filtre sayısı, boş arama/gerçek boş/yükleme/keşif hatası ayrı. Seçim modu checkbox ve toolbar'ı açar; filtre dışı hedef çıkarılır, sayı güncellenir, batch snapshot iptal edilir; stop/dismiss güvenli yerel işlemleri kaybolmaz.

| Gerçek phase / durum | Ana eylem | Diğer güvenli eylem |
|---|---|---|
| IDLE, STOPPED, COMPLETE | Başlat (geçerli ayar + preview) | Ayar, hedefe geç |
| READY manual | Komutu kopyala | Duraklat, durdur, tam önizleme |
| READY confirm | Mevcut açık gönderim onayını incele | Duraklat/durdur |
| READY auto (mevcut capability ve izin) | Duraklat | Durdur |
| WAITING | Duraklat | Durdur, doğrulanmış kalan süre |
| AWAITING_EVIDENCE | Durumu incele | Mevcut izinli güvenli durdurma; yeni girişim yok |
| PAUSED | Sürdür (uygunluk/kimlik/teyit) | Durdur |
| INTERVENTION_REQUIRED | Neden ve çözümü incele | Mevcut güvenli terk/iptal |
| ROLLOVER_PENDING/UNCERTAIN | Manuel devir ayrıntısı veya müdahale | İptal et ve durdur |
| UNKNOWN, offline, halted, yanlış scope, kapalı gate | Durumu/uygunluğu incele | Yetki azaltan mevcut güvenli işlemler |

Matris yalnız sunum kararıdır; arka plan doğrulaması tek yetkili kaynak. Kopyala gönderim değildir ve count artırmaz. Manuel READY model üretimi değildir. Onaylı gönderim yalnız mevcut ayrı açık per-send onayı, gerçek uygunluk ve yetki sınırı; yeni bağlantı yok. Otomatik devir UNAVAILABLE, yeni worker recovery yok. Kullanıcı tercihini açmak sağlayıcı yetkisi değildir. Aktif oturum snapshot ile düzenlenebilir gelecek ayarlar ayrılır; zorunlu onaylar ve optional permission kullanıcı jesti korunur. Devir aday/kapsam/bağlam/boş taslak üç teyidi, belirsiz sonuç, kota ve stop mevcut servis kurallarına bağlı.

## Tasarım belirteçleri

| Rol | Dark | Light |
|---|---|---|
| canvas | #101318 | #F5F7FA |
| surface | #1A2029 | #FFFFFF |
| text | #F0F3F8 | #1B2430 |
| muted | #B1BDCD | #526174 |
| primary background | #2864B5 | #245DB0 |
| primary foreground | #FFFFFF | #FFFFFF |
| link/focus | #80B5FF | #245DB0 |
| subtle divider | #303944 | #D7DDE5 |
| control border (gerekli sınır) | #77879B | #758396 |
| selected surface | #202F44 | #E6EFFC |
| ready/success | #69DBA0 | #167344 |
| waiting/paused | #E9BB68 | #875600 |
| intervention/danger | #FF9C9C | #B4232E |

Ayırıcı dekoratif; gerekli kontrol sınırında 3:1 doğrulanır. Seçim sadece renk değil: metin/simge/aria-current veya seçili durum. Hover/pressed/focus/disabled ve selected renk çiftleri uygulamada hesaplanır; plan palette kontrolü tam WCAG uygunluğu değildir. Native forced-colors, sistem teması, prefers-reduced-motion; focus ring 2px+offset, uygun kontrast. Ana eylem 36–40px, ikon düğmesi 32–36px; minimum hedef 24x24 CSS px istisnalar standarda göre; kompakt mod hedefleri küçültmez. Normal metin 14px, ikincil 12–13px, başlık 18px/600, bölüm 15–16px/600, Segoe UI Variable/Segoe UI/system-ui, tabular nums, 4/8/12/16/24 spacing, 6–8px radius, 1px border, 100–160ms geçiş (reduced-motion kapatır). Ölçek rem tabanlı; yükseklik içerikle büyür. Yerel simgeler özgün veya lisansı kayıtlı; ikon tek başına anlaşılmaz eylem yok, erişilebilir isim ve gerekli görünür metin.

## Akış, durum, hata ve erişilebilirlik

Ürün günlük bütçeleri ve başlangıç koşulları R09-UI-WORK-PLAN.md. Bir işlem grubu tek primary; geçersiz eylem gizlenir veya nedenini belirten disabled; acil/yerel güvenli durdurma her zaman korunur. Kalıcı kritik uyarı, kısa polite başarı, uygun assertive kritik uyarı, tekrar eden aynı olay dedup. Teknik kod isteğe bağlı; işlem başarısızsa neden/çözüm, veri doğrulanmadıysa başarı yok. UI kullanıcı metnini textContent/value üzerinden korur; HTML olarak yorumlamaz. Aktif kullanıcı düzenlemesi/odak/scroll korunur, eski async sonuç kimlik/epoch/revision ile elenir, güvenlik olayı geciktirilmez. Native HTML semantiği, label, erişilebilir isim, klavye Tab/Shift+Tab, uygun sekme pattern, odak yönetimi ve geri dönüş; hidden panel tab sırasından çıkar, keyboard trap yok. %200 metin büyütme ve 320 CSS px reflow ayrı; gerçek Windows DPI %100/%150/%200 ve gerçek ekran okuyucu saha ölçümü ayrı. WCAG 2.2 AA hedef, henüz uyumluluk beyanı değil. Tüm TR/EN görünür/aria/error/empty state eksiksiz, özel komut ve sohbet başlığı çevrilmez.

## Teknik sınır

Vanilla HTML/CSS/ES Modules; mevcut src/ui/popup.html/js/css, model.js, locale.js, presentation.js. İhtiyaç varsa shell/tokens/components/layout ayrımı, gerekçesiz dosya çoğaltma yok. Yeni font/ikon ağı, UI framework, storage şeması, manifest izni, polling/keepalive, dış API, telemetri yok. Mevcut core/services/adapters/prompts/background ve messaging kontratı korunur; gerekçeli bir sözleşme kusuru olursa ayrı etki kaydı ve yeniden kabul. UI hiçbir zaman servis yetkisini yeniden uygulamaz veya genişletmez. Tüm eski kontrollerin sahipliği envanterde; test id sözleşmeleri korunur veya eşdeğer davranışla belgeli taşınır. Geri dönüş önceki sabit RC.3.

## Tasarım referansları

- Fluent 2: https://fluent2.microsoft.design/design-principles
- Linear: https://linear.app/now/how-we-redesigned-the-linear-ui
- VS Code: https://code.visualstudio.com/api/ux-guidelines/overview
- NN/g: https://www.nngroup.com/articles/ten-usability-heuristics/
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- WAI-ARIA APG: https://www.w3.org/WAI/ARIA/apg/patterns/
- Edge Side Panel: https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/sidebar

Kaynaklar tasarım ilkesi olarak referans; üçüncü taraf ürün UI kodu, görseli ve simgesi kopyalanmaz.
