# T07-11/12/13 — Yerel scheduler, watchdog ve kaynak/tanılama

2027-01-01 · OLP-001-R06 · kaynak commit `a95d25260beaf9caa22aaa61de6c3be7519283ad`.

| Kabul | Uygulanan yerel kapsam ve kanıt | Genel durum |
|---|---|---|
| AC-T07-11 | Tek native alarm; mevcut T06 wait ve proof deadline; boşta timer yok; geç/ilgisiz alarm yetki vermez; batch hedef başına seri sıra bırakma, seçili/global stop iptali; 72 saat sentetik guard | IN_PROGRESS — yerel U/I PASS, canlı gözlem uyandırması ve F açık |
| AC-T07-12 | Mevcut restart/suspend/limit/kimlik korumaları; yerel offline güvenli müdahale; kayıp proof deadline; yeniden otomatik başlatma yok | IN_PROGRESS — yerel U/I PASS, provider geçici hata backoff/circuit breaker ve gerçek bağlantı/bellek baskısı/Edge F açık |
| AC-T07-13 | Başlık olaylarında gereksiz uzlaştırma yok; anonim allowlist durum ve hata kaydı; opt-in ayrıntı, 100 olay/64 KiB/24 saat, açık export/clear; 1/2/10 aktif yerel hedef ve 100 checkpoint performans referansı | IN_PROGRESS — yerel U/I PASS, gerçek Edge CPU/RAM ve bellek baskısı davranışı açık |

## CI

İlk kaynak c2edb2da8ed8bfd0db7b5d348f0441b998794edb, [CI #25](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53191905711) 76/76 PASS. Son kaynak `a95d25260beaf9caa22aaa61de6c3be7519283ad`, [Foundation CI #26](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53192256260), job 164720091913. GitHub API completed/success, gerçek log Node 80 tests / 80 pass / 0 fail / 0 skip. Önceki 73 test korunur, 7 yeni grup. Chromium T08/T09/T10 DOM integration PASS, performans ve paket referansı success. Ücretsiz standard Ubuntu runner, gerçek Edge değil.

## Teknik kararlar ve kapsam sınırı

- local-scheduler tek native `alarms` izni. Bekleyen yerel wait/proof yoksa alarm yok, yeniden worker açılışında önceki aktif session kurtarma kuralı uygulanır. Alarm sadece mevcut durumun taze değerlendirmesini tetikler; yeni rezervasyon veya gönderim yapmaz. Edge alarm çözünürlüğü ve zamanında çağrı garantisi yok; gerçek cihaz saha açık. Sıkı proof üretimde etkin değil. Manuel hazır oturum için arka plan sorgulaması yok.
- Batch her hedefin ardından ortak seri sırayı bırakır; seçili stop henüz bekleyen seçili hedefleri iptal eder, global stop epoch iptali korunur. Ayrı paralel işlem motoru eklenmedi. Başlık değişiminde oturum uzlaştırması gereksiz, arayüz kendi olay güncellemesini korur.
- Browser offline olayı yerel bağlantı ipucu, sağlayıcı hatası tespiti değil. Etkin oturumlar güvenli müdahale durumuna geçer, açık kullanıcı işlemi olmadan tekrar başlamaz. Geçici provider gözlem hatası için backoff/circuit breaker canlı adaptör yokluğunda tamamlanmış sayılmaz; gerçek bellek baskısı bildirimi/kapasite davranışı ayrıca açık.
- diagnostics ayrı yerel kayıt, sadece izinli teknik kod ve zaman; sürüm export üst bilgisi. Sohbet içeriği, başlık, URL, kullanıcı/işlem/oturum kimliği yok; harici aktarım yok. Varsayılan ayrıntı kapalı, hata kayıtları açık; opt-in durum geçişi gerçek storage event ile bağlandı. Aynı kod 60 sn dedup; 100 olay, 64 KiB, 24 saat üst sınırı. Eski kayıtlar okuma/yazma sırasında kalıcı temizlenir; boşta sırf temizlik için alarm yok, dolayısıyla hiç erişilmeyen fiziksel kayıt kesin 24 saatte otomatik silinmiş sayılmaz. UI mevcut gelişmiş details, açık JSON dışa aktarım ve temizleme. Arıza ana işlevi engellemez. Tanılama için yeni harici kütüphane yok.
- Gerçek Edge F ve canlı ChatGPT entegrasyonu yapılmadı; T07-03/04 BLOCKED. T07-11/12/13 tam PASS değildir. RELEASE_READY=false.

## Performans referansı

CI #26 Linux x64 Node v24.24.0, 30 iterasyon. 100 STOPPED checkpoint: 30 depolama okuması, ortalama 1.215 ms liste, kısa 501 ms boşta CPU 1.228 ms, RSS 53,460,992 -> 61,931,520 bayt, heap 5,063,792 -> 5,141,136 bayt. Eski yol 3030 okuma referansı korunur.

| Etkin sentetik yerel hedef | 30 liste + deadline kontrolü toplam ms | CPU ms | Process RSS bayt |
|---:|---:|---:|---:|
| 1 | 1.353 | 2.042 | 62,513,152 |
| 2 | 1.166 | 1.152 | 62,513,152 |
| 10 | 4.220 | 5.886 | 62,906,368 |

Tek kısa fixture örneği, process toplamı; gerçek Edge ek RAM/CPU veya canlı gönderim performansı değildir. Deterministik test ZIP: 33 dosya, 180066 kaynak bayt, 63491 ZIP bayt; SHA-256 95b9888870ff818e886e3c33c4fe0852af987312e25cfea430e39cc9647570f0. Dağıtım RC değildir.

Kesin kabul 28/64, paket 6/12. T10 R06 yeniden kabul açık, T11 ertelendi.
