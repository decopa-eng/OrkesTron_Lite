# R10 — RC.10 birleşik manuel saha kabulü

Sabit kaynak `ab43a7fe4a97a713c61787f2501245005861804e`; iç ZIP SHA-256 `dd9f5875363aa9cd4fae05c11ee5c0330e21d1ebe26ab9a090ecd5177ec2c8d1`. [Kurulum](../INSTALL-DEV-RC10.md). [RC.3 D01–D04](R08-RC3-field-gate.md) tarihsel protokolü aynen korunur, sonuçları yeni aday için otomatik PASS değildir. FIELD-RC7-UI-CONTEXT-01: native yan panelde yalnız ayrı sayfa alternatifi, standalone sayfada yalnız yan panel alternatifi, toolbar popup iki uygun alternatif; yanlış bağlam eylemi yok. R10 ORBIT Signature R12, 200% TR/EN reflow, normal/kompakt ve global stop, seçim/arama temizleme ve veri durumu doğrulanır. Tek etkilenen saha oturumu: D01–D04 ve yeni UI kontrolleri birlikte. Gerçek cihazda hassas olmayan sentetik/manuel sohbetler; deneysel tercihler kapalı.

| ID | İşlem ve beklenen |
|---|---|
| D01 | Normal/proje, duplicate, iki hedef, manuel start/copy/pause/resume/stop. Doğru hedef, gönderim yok, sayaç artmaz; sekme kapanması ve iki görünüm uzlaştırması. |
| D02 | RC.3 D02 aynı proje manuel devir, üç açık teyit ve kullanıcı sağladığı referans; toplam korunur, yeni hedef PAUSED, eski sohbet kalır; yanlış kapsam reddi; aynı kapsamlı iki görünüm korunur, çelişkili kaynak/aday kapsamı reddedilir. |
| D03 | Koruma ve isteğe bağlı güç, normal bağlantı kesintisi/Edge restart; koruma bırakılır, kendiliğinden sürdürme yok, sayaç korunur; native alarm uyandırma/normal gecikme gözlemi, zorla zaman/kota tetiklemesi yok. |
| D04 | TR/EN, tanılama aç/kapat/export/clear, hata okunabilirliği; yalnız izinli teknik metadata, temizleme sıfır. |
| UI-F01 | Öncelikle gerçek toolbar popup: 400px intrinsic içerik minimumu, normal okunabilir başlık/stop/nav, yatay taşma yok; sonra native yan panel/ayrı sayfa, dar/geniş liste/ayrıntı; uzun başlık, boş/filtre/hata, scroll ve global stop. 100/150/200 DPI uygulanabilen koşullar; klavye Tab/Shift+Tab, ekran okuyucu ve yüksek kontrast ayrı gözlem. |
| UI-F02 | Üç çalışma alanı, kütüphane/oluşturucu, tam metin/clipboard, ayarlar ve yedek önizleme, kullanıcı tercihi kalıcılığı; yalnız gerekli değişen işlemler. |
| UI-F03 | Kullanıcı görsel kabulü; 13 günlük işlem bütçesi (yerel kanıt mevcut; gerçek fiziksel kullanımda sapma varsa kaydet); ekran okuyucu/kontrast/odak, gerçek Edge kaynak referansı. |

**Açık FIELD-RC5-02 (D01/D03/UI-F01):** kullanıcı RC.5 ekran görüntüsünde okunabilir toolbar popup, proje sohbetinde müdahale gerekiyor 0/20; sohbet yenileme sonrası düzelmiyor. Teknik neden henüz bilinmiyor. [İnceleme](../audit/FIELD-RC5-02.md). Aynı proje/kimlik, geçici loading ve complete, gerçek farklı kimlik, bağlantı/izin kaybı, belirsiz önceki sonuç ve açık kullanıcı durdurma/kurtarma ayrı doğrulanmalı. Yenileme tek başına belirsiz oturumu yeniden başlatmaz. Sebep ve çözüm adımı görünür, sayaç korunur. RC.10 yerel CI 277/277 PASS, R09/R10 performans review=[]; paket teslim doğrulaması ayrı T11 kaydında. [R01–R05 hedefli senaryoları](FIELD-RC5-02-NEXT-CANDIDATE.md) D01/D03/UI-F01 ile birleştir; gerçek saha OPEN.

CPU/RAM gerçek Edge/Windows aynı profil, aynı sekme/ayar, önce referans sonra aday; idle/active ayrı, 60 sn örnek, 3 tekrar median, ortak süreç sınırı açıklanır. Mevcut Linux fixture karşılaştırması gerçek Edge ölçümü değildir. Uygulanmayan senaryo NOT_TESTED. Hesap/model kotası veya güvenlik kontrolü zorlanmaz; 24 saat nihai uygun aday için ayrı. Önceki RC.3/RC.1 kanıtı tekrar gerekmeyen davranışlarda korunur.

Sonuç kaydı: kaynak ve iç hash; Edge/Windows/DPI/monitör; D01–D04 ve UI-F01–03 PASS/FAIL/NOT_TESTED; gerçek yapılan kesinti; ölçüm koşulu; anonim kusur adımı/kodu; kullanıcı görsel kabulü. Sonunda tümünü durdur, güç korumasını kapat ve bırakma durumunu kontrol et.

Otomatik sohbet devri isteğe bağlıdır, mevcut üretimde kullanılamıyor. Deneysel özelliklerin gerçek uygunluğu ve yetki doğrulaması bu manuel protokolün parçası değildir. RELEASE_READY=false.

## T07 odaklı sonuç kaydı

| Saha senaryosu | Kriterler | Kanıt |
|---|---|---|
| D01 | 01, 02 | Normal/proje kimliği, açık kullanıcı kopyalama ve hedefe geçiş, sayaç 0 |
| D02 | 16–20 | Manuel devir, kullanıcı referansı, kapsam uyuşmazlığı, tek paused master |
| D03 | 06, 07, 11, 12, 20 | Native koruma/güç bırakma, gerçek kesinti/restart, otomatik resume yok |
| D04 | 13 | Anonim yerel tanılama ve gerçek kaynak ölçümü |

T07-08/09/10/14 gerçek sağlayıcı sinyali ve T07-03/04 canlı uygunluk bu manuel oturumla kabul edilmez. Sadece uygulanmış olguları PASS/FAIL/NOT_TESTED olarak kaydet; hiçbir otomatik modu açma. RC.10 yeni izin/erişim kapsamı getirmez.
