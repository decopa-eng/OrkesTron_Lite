# T07-03 / T07-04 — Aktivasyon hazırlığı ve canlı kabul kapısı

02.01.2027 · incelenen kaynak `43bb96b4449b3bb5dac4692a2d576ecb38f7c82c` · kullanıcı hedefi: yazılı yetki ve desteklenen mekanizma doğrulandığında yeniden geliştirme gereksinimini en aza indirmek.

## Mevcut altyapı

| Bileşen | Onaylı devam | Otomatik devam |
|---|---|---|
| Ayrı kullanıcı tercihi | Mevcut, default-off | Mevcut, default-off |
| Yetki/tercih ayrımı ve storage readback | Mevcut | Mevcut |
| Açık başlangıç ve sabit oturum ayarları | Mevcut | Mevcut |
| Yerel işlem/teslim/sayaç sözleşmesi | Fixture kanıtı mevcut | Fixture kanıtı mevcut |
| Stop, iptal, izin kaybı, restart | Yerel kanıt mevcut | Yerel kanıt mevcut |
| Gerçek sağlayıcı uyumluluğu ve F | Doğrulanmadı | Doğrulanmadı |

Kaynak: src/services/feature-gate.js, src/services/messaging.js, src/background.js, src/ui/popup.js, src/ui/popup.html; mevcut regresyonlar ve T07 kabul raporları. Önceki tam CI 53352725766 (274/274 PASS, R09/R10 review=[]); incelenen yeni kaynak CI 53353120393 Node/Chromium/service perf/package/R09 PASS, R10 sonucu henüz açık.

## Kabul sırası

1. Yazılı yetkinin gerçekten sağlanan belge üzerinden ürün, hesap, işlem türü, izinli entegrasyon ve sınırlar bakımından doğrulanması. Yerel checkbox yetki belgesi değildir.
2. Belgenin izin verdiği ve gerçekten desteklenen mekanizmanın mevcut adaptörle uyumunun doğrulanması. Uyum yoksa kapalı kalır; ayrı, izinli adaptör gerekebilir.
3. Doğrulanmış koşullarda kontrollü gerçek saha kabulü: doğru hedef, taze onay (onaylı mod), açık oturum başlangıcı (otomatik mod), gerçek teslim ve yeni yanıtın doğrulanması, sayaç, stop/izin kaybı ve belirsiz sonuçta güvenli duruş. Normal kullanım sınırları geçerlidir.
4. Yalnız ilgili modun kanıtı tamamlandıktan sonra bağımsız kesin kabul; diğer mod otomatik olarak kabul edilmez. Mevcut kullanıcı tercihleri Ayarlar / Deneysel özellikler ve yetki bölümünde ayrı durur. Tercih değişikliği kendi başına oturum başlatmaz.

## Açık teknik sınırlar

Mevcut deneysel adaptörün aktif hedef, desteklenen arayüz, yeni tur, işlem zaman sınırı ve belirsiz sonuçta duruş koşulları vardır. Üretimde otomatik sohbet devri desteklenmez; doğrulanmış uzunluk/etkin süre bağlantısı ve kapsamlı gerçek arka plan/worker dayanıklılığı açık. Bir belge tek başına bu uyumluluk ve saha eksiklerini kapatmaz. T07-03/04 BLOCKED, RELEASE_READY=false. Bu inceleme hiçbir canlı yetkiyi, izin kapsamını, varsayılan tercihi veya kullanım sınırını değiştirmedi.

## Aktivasyon hata yolu iyileştirmesi

T07-03/04 activation UX: native optional permission request rejection previously bypassed the checkbox reset and exposed raw error; truthy non-boolean result could be treated as granted. Normalize rejection and require exact true in both existing permission controls. Chromium fixture covers rejection, denial, unexpected result for both independent preferences; no enabled record or session created. Existing opt-in, default-off and runtime grant checks unchanged. No new access, permissions, provider calls or live automation. Prior exact CI 53354632217 277/277 PASS, R09/R10 review=[]; new CI pending.
