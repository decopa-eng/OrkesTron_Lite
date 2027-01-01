# T11 — Kullanıcı onaylı eksik geliştirme RC teslimi

2027-01-02 Türkiye saati · OLP-001-R07 · 0.0.1-dev-rc.1

Kullanıcı bu turda eksik canlı özelliklerin açıkça belirtilmesi şartıyla kurulabilir geliştirme sürümünü ve T11 çalışmalarını açıkça onayladı. Bu, nihai 1.0.0 yayın onayı veya canlı uygunluk/gerçek saha kabulü değildir.

| AC | Sonuç | Kanıt |
|---|---|---|
| T11-01 | PASS (eksik geliştirme RC) | Sabit kaynak, geçerli tam yerel regresyon, değişen canlı yüzey için risk odaklı kaynak/paket incelemesi, bilinen saha/uygunluk blokajları ayrı |
| T11-02 | PASS | Gerçek deterministik ZIP, kaynak byte ve allowlist, CRC, iki üretim eşitliği, diskte ve indirilen kopyada SHA-256 |
| T11-03 | PASS | [Kurulum/geri dönüş](../INSTALL-DEV-RC.md), [indirilebilir gerçek artefakt](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53217515944/artifacts/18432038479), başarılı indirme ve içerik/hash doğrulaması |

## Kaynak, yerel kapı ve sınırlamalar

- Kaynak commit: `a139cb9c8bb914001f5d684843e90d747c1bb574`. Foundation CI [#55](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53216364726), job 164796622247; npm test 146/146 PASS, fail 0, skip 0; Chromium DOM, Node performans ve Python deterministik ZIP PASS. Linux x64 Node v24.24.0, ücretsiz standard runner. Önceki 552bb92... ön hazırlıkta üretim ve test blob/mode/size karşılaştırması, bu tur 552bb92... ile kaynak arasında yeniden eşitlik kontrolü. Kaynak değişmediğinden tam regresyon yeniden çalıştırılmadı.
- Mevcut manuel, depolama, devir ve koruma yerel kanıtları korunur. Canlı deneysel onaylı send/observe, exact sender/operation/document/route, explicit approval ve durable reserve/complete, single click, uncertain no resend; auto coordinator üretimde instantiate edilmez, synthetic proof runtime yetkisi yok. Önceki T10 denetimi tarihsel; mevcut background, live-send, messaging, automatic-continuation ve static test kaynakları incelendi. İndirilen ZIP üzerinde permission/CSP, no persistent injection, no direct network sinks, single click/isolated native entry, exact grant, auto/synthetic gate ve runtime proof route sınırı tekrar kontrol edildi. İncelenen yerel kapsamda çözülmemiş kritik/yüksek yayın engeli tespit edilmedi. Bu bağımsız güvenlik taraması veya açık yokluğu garantisi değildir; Daybreak skill okundu, gerekli native launcher/context mevcut değil.
- Eksik özellikler: T07-03/04 formal BLOCKED; onaylı gönderim deneysel kod olarak mevcut, gerçek ChatGPT/Edge saha ve uygunluk yok. Otomatik devam ve otomatik sohbet devri üretimde kapalı; R07 canlı otomatik tetikler kapalı. Yerel fixture gerçek sağlayıcı kanıtı değildir. Gerçek Edge native izin/uyku/worker/CPU/RAM ve bağımsız güvenlik taraması açık. Mevcut eksik geliştirme RC için kullanıcı kararı bu blokajları görünür bırakır.

## Gerçek paket

- [Paketleme run](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53217515944), job 164800237240: completed/success; sabit source checkout, 38 regular git blob hash karşılaştırması, exact allowlist, manifest ve gerekli yollar, mevcut tests/package-size.py deterministik build, gerçek dosyayı diskten tekrar okuma ve iki üretim/hash/CRC/source bytes eşitliği PASS.
- Inner ZIP: OrkesTron-Lite-0.0.1-dev-rc.1.zip; 91083 bayt (88.95 KiB); 38 dosya, 266809 açılmış kaynak bayt; manifest kökte, src yalnız, test/iş planı/gizli veri dahil değil. SHA-256: `30169427e2d341ef9bc355b25ff2c2425bc9e435e83bc836bb028dc69978b956`.
- [GitHub Actions artefaktı](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53217515944/artifacts/18432038479), ID 18432038479; 92012 bayt, dış ZIP SHA-256 `c0e70f3edb1968f849e3a79cf9cfb1eb85cac79a5c8b9c7a4ff3acbb9c58cd1a`; expiry 2027-04-01 23:38:47 UTC, GitHub hesabıyla giriş gerekebilir. Artifact indirme başarılı; indirilen dış ZIP hash/CRC, iç ZIP hash/CRC/38 dosya ve manifest, checksum/BUILD.json eşitliği ayrıca yerel container'da doğrulandı. İç ZIP doğrudan kullanıcıya da teslim edildi. GitHub Releases/mağaza yayını yapılmadı.
- [Kurulum, güncelleme, yedekleme ve geri dönüş](../INSTALL-DEV-RC.md); [ortak saha protokolü](FIELD-READINESS-R07.md). Aynı kaynak/hash için bağımsız saha ile başlanabilir, canlı uygunluk yoksa canlı bölüm denenmez. T12 kriteri kapatılmadı.

35/73 kesin AC (%47,95), 7/12 paket (%58,33), T11 3/3. RELEASE_READY=false.
