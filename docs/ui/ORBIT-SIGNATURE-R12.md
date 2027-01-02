# ORBIT Signature R12 — Obsidian Sapphire Edition

2027-01-02 · OLP-001-R10 · kullanıcı tarafından onaylanan tasarım yönü; uygulanmış arayüz veya saha kabulü değildir. Ürün adı OrkesTron Lite olarak kalır; ORBIT iç tasarım sistemi adıdır. “Precision Chat Control” önerilen marka alt satırı; yerel çalışma niteliği ve gerçek durum her zaman anlaşılır.

## Kimlik ve kapsam

5.3.0 referansı `decopa-eng/OrkesTron@3367046f44fe533a1baa692f66c4a0f67d1e980b`; popup.html, dashboard.html/css, sessions.html/css ve özgün yörünge sembolü kaynak incelemesi. 5.3.0 marka derinliği, okunur hiyerarşi ve özel sayaç tasarımı geri kazanılır; sabit genişlik, küçük metin, fazla rozet, iç içe kaydırma ve Lite dışı işlevler taşınmaz. Linear/Fluent 2/Raycast/VS Code görsel ilkeleri referans, kod/asset kopyası değil. V2 işlevsel, güvenlik ve erişilebilirlik sözleşmesi korunur; yeni görsel standardın çelişen sunum hükümleri önceliklidir. Tek HTML/JS/CSS kabuğu, yalnız ChatGPT, üç çalışma alanı; yeni provider/agent/istatistik/puanlama, runtime dep/izin, storage şema, dış font veya CDN yok.

## Semantik token sözleşmesi

| Rol | Dark | Light |
|---|---|---|
| canvas | #0B1018 | #F2F4F7 |
| surface | #111923 | #FFFFFF |
| raised | #182330 | #E8EDF4 |
| selected | #202F43 | #DCE7F6 |
| input | #080D15 | #FFFFFF |
| text | #F1F4F8 | #162231 |
| secondary | #B4C0D0 | #43566D |
| muted | #91A2B8 | #52657C |
| accent | #ABC8F5 | #345C92 |
| accentText | #0B1018 | #FFFFFF |
| brand | #D6B783 | #805624 |
| success | #7FD6B6 | #19694F |
| warning | #F0C47D | #82500E |
| danger | #FFA9B3 | #A42B40 |
| border | #6D8199 | #718096 |
| divider | #2B3848 | #CDD5E0 |
| focus | #ABC8F5 | #345C92 |

Nötr yaklaşık %85, safir %10, marka %2 ve durum %3 kompozisyon hedefi; kritik durum asla kotaya göre gizlenmez. Marka şampanya/bronze yalnız marka detayı, başarı jade, uyarı amber, hata rose; safir etkileşim ve seçim. Dekoratif divider kontrol sınırı değildir. Hover/pressed/focus/disabled ve gerçek composited background ayrı ölçülür. Light border #77869A → #718096 (seçili yüzeyde 2.97→3.21:1). Gradyan yalnız marka varlığında, mat yüzeyler; neon, cam, parallax, sahte canlılık ve sürekli animasyon yok.

Segoe UI Variable/Segoe UI/system-ui; başlık 18–24px, normal 14px, ikincil 12–13px; rem ve tabular nums. 4/8/12/16/24 aralık, 6/8/12/16px radius; 16–20px çizgi ikon, 36–42px normal etkileşim, en az 24×24 CSS px gerekli hedef (WCAG istisnaları ayrıca değerlendirilir). 120–180ms işlevsel geçiş, reduced-motion kapatır. Focus görünür, metin/simge/durum birlikte; forced-colors native renkleri. Koyu/açık/sistem, kompakt ve mevcut ölçek tercihi korunur. 200% browser zoom/teks büyütme ve Windows DPI ayrı test.

## Görünüm ve etkileşim

Popup native intrinsic 400px içerik minimumu yalnız gerçek popup; 415/420 outer viewport regresyonu korunur. Dar yan panel 320–479 tek sütun liste/ayrıntı, 480–767 geniş tek sütun; >=768 master/detail, >=1200 ölçülü sol nav ve çalışma alanı, >=1600 kontrollü maksimum satır. 280 best effort; kritik kontrol erişilebilir. Gerçek native context ayrı, width tahminiyle surface seçilmez. Açık görünümün tekrar açma düğmesi görünmez; desteklenmeyen alternatifi gösterme. Dar yükseklikte global stop her zaman tek eylem ve odak örtülmez; tek ana scroll, genişte iki eş düzeyli bölge. No overlay on ChatGPT. Tek global hata/durum; normal tekrarlı sayaç/metin yok.

Oturum merkezi: marka üst başlık, gerçek yerel çalışma modu, global stop, mevcut koruma durumu; yalnız mevcut kayıtlardan sohbet/yerel etkin/müdahale özeti, ayrı analytics/istatistik ekranı yok. Bilinmeyen okuma 0 değildir. Liste tek master/chatKey, scope uyumu, durum metni + simge, seçim çizgisi; ilerleme yalnız gerçek kayıt varsa, count/limit doğrulanmış; 0/20 manuel kopyalamayı gönderim saymaz. Tek işlem hedefe geç, görünür çoklu seçim, boş seçimi temizleme gizli; desteklenmeyen/boş işlem disable/hide. Tam başlık erişilebilir. Ayrıntıda sabit oturum komutu ve sonraki başlangıç talimatı ayrı; tek bağlamsal primary. Önceki V2 state/action matrisi, devir teyitleri, güvenli durdurma, hata persistence ve izin sınırı bağlayıcı.

Komutlar: özgün 10 OP/kişisel/recent/favorite/default, sade liste-editör, gerçek favori eylemi, tam metin/Unicode/CRLF; builder bütünleşik editör, sonuç kesin önizleme, stale onay reddi. Ayarlar: 6 mevcut kategori, tutarlı etiket ve switch/field; salt okunan veriyi kontrol gibi gösterme, izin ve backup teyidi korunur, unknown/unavailable açık. Mevcut yerel tanılama ve gizlilik sınırı; aktif kullanıcı düzenlemesini refresh ezmez.

## Görsel kalite kapısı

İlk tasarım freeze: aynı sentetik veriyle mevcut Lite ve ORBIT karşılaştırması, dark/light, 320/400/768/1200, uzun başlık, empty, error, paused/intervention, normal+proje, yoğun liste, komut ve ayarlar; en az bir gerçek browser görseli her kritik çalışma alanı/tema ve üç yüzeyden. Ölçütler: marka özgünlüğü, tipografi ve optik hizalama, hiyerarşi, renk disiplini, bilgi yoğunluğu, bağlam/doğruluk, okunabilirlik. Her birinde PASS/REWORK ve gerekçeli screenshot karşılaştırması; toplam öznel puan veya yapay 9.5/10 kabul sayılmaz. Kullanıcının görsel onayı zorunlu; uygulama F ve işlev kabulünden ayrı. Harici varlık kullanılmaz; kullanıcıya ait 5.3.0 asset seçilirse kamuya yayım hakkı ve köken kaydı önce doğrulanır.

Referans: https://fluent2.microsoft.design/design-principles · https://linear.app/now/how-we-redesigned-the-linear-ui · https://www.raycast.com/ · https://code.visualstudio.com/api/ux-guidelines/overview · https://www.w3.org/TR/WCAG22/ · https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/sidebar. Referanslar tasarım ilkesi; üçüncü taraf UI aktarımı değil.
