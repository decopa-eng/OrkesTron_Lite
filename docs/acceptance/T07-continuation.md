# T07-08/09/10 — Yerel yanıt, işlem ve teslim sözleşmesi

2027-01-01 · OLP-001-R06 · kaynak commit `79ca1c0f7491440a394082adb13fafc32692160e`.

| Kabul | Yerel kanıt | Genel durum |
|---|---|---|
| AC-T07-08 | Tam şemalı metadata, belge ve artan olay sırası, hazır/generation, taslak, bağlantı, limit; mevcut lifecycle, sabitlik, taze rezervasyon, eski/olumsuz sinyal iptali | IN_PROGRESS — yerel U/I PASS, canlı F/uygunluk açık |
| AC-T07-09 | Sıkı fixture modunda açık onay + gözden geçirilen sıra veya açık auto start; değişmez komut, tek kalıcı T06 rezervasyon, yeni anlık gözlem, yanlış/çift/eskimiş işlem reddi | IN_PROGRESS — yerel U/I PASS, canlı gönderim yok |
| AC-T07-10 | Hedef/session/operation/delivery/document/response bağı; ayrı teslim, başlama, iki kararlı tamamlanma örneği; tek sayaç artışı, iki turda sınır, eski kanıt, restart ve stop, kayıp/çelişkili kanıt | IN_PROGRESS — yerel U/I PASS, gerçek teslim/yanıt kanıtı yok |

## CI

İlk kaynak 42659c9ae51a49031faf5499e03e1dcaeaf2d719, [CI #23](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53190971174) 70/70 PASS. Son kaynak `79ca1c0f7491440a394082adb13fafc32692160e`, [Foundation CI #24](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53191203530), job 164716752320, ücretsiz standard Ubuntu runner. GitHub API completed/success ve log: Node 73 tests, 73 pass, 0 fail, 0 skip. Önceki 65 grup korundu, 8 yeni strict-continuation grubu; mevcut lifecycle testinde 72 saat sentetik boşluk genişletildi. Chromium T08/T09/T10 DOM integration PASS, performans ve paket referans adımları success.

## Teknik kararlar / düzeltmeler

- `src/core/response-monitor.js` saf, içeriksiz, tam şemalı gözlem ve mevcut lifecycle. Belge kimliği, sıra, saat, soyut turn etiketi, bağlantı, hazır/generating, taslak boşluğu, limit; metin veya DOM/ağ erişimi yok. Gözlem kopyası korunur. Limit/belge değişiminde müdahale; olumsuz rezervasyon gözlemi eski ready kararını iptal eder.
- `src/core/delivery-evidence.js` ve mevcut `src/services/sessions.js` tek seri işlem/sayaç yazıcısı. Kalıcı pending işlem kimliği oluşmadan fixture grant yok. Ayrı teslim ve response start, aynı response için 1.5 sn sabit tamamlanma; eski veya farklı işlem/teslim reddi. Çelişkili tamamlanma, gözlem boşluğu/saat sapması, bağlantı/limit/taslak/belge kaybı, ACK/başlama eksikliği müdahale gerektirir. Sayaç yalnız tam zincirde artar. Kanıt bellekte; restart pending kaydı belirsiz duruma taşır, otomatik yeniden gönderim yok. Eski manual syntheticEvidence yöntemi strict mod sayacına erişemez.
- Fixture `checkContinuationFixture` çağrısı mevcut 60 sn ACK/başlangıç ve 75 sn ilerleme gözlemi aralığını kontrol eder; bunlar önceki lifecycle eşiklerinin yerel başlangıç tercihleri, gerçek sağlayıcı SLA'sı değildir. Kendi kendine tetiklenmez; scheduler/watchdog bağlama T07-11/12. 72 saat sentetik süre gerçek 72 saat saha testi değildir.
- Üretim createSessions varsayılan syntheticEvidence=false, syntheticContinuation=false; gerçek UI mesajı bu yöntemleri çağırmaz. Üretimde manual hazırlama korunur, onaylı/otomatik BLOCKED. Fixture grant NOT_SENT; teslim doğrulama sözleşmesi gerçek sağlayıcı yetkisini veya gerçek teslimi kanıtlamaz. Yeni izin/çalışma zamanı bağımlılığı yok. Canlı uygun mekanizma bulunmadan üretim açılmaz; T07-03/04, T07-08/09/10 F açık. RELEASE_READY=false.
