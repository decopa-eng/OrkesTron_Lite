# R06/R07 — Zaman, limit ve bütünleşik yerel regresyon

OLP-001-R07 · test edilen kaynak `f53f39f00a67924ca7df46e8b2274f1f8eb34566` · CI log zamanı 2027-01-01 UTC.

## Kabul

| AC | Durum |
|---|---|
| T06-02 | PASS (U): mevcut doğrulanmış tek sayaç, 49/50/51/1000 ve MAX_SAFE_INTEGER, duplicate/stale, bekleme ve saat sapması, stop/suspend/restart, segment ve activeMs, devir/bağlam sayılmaz, son hedef ve tamamlanma kanıtı |
| T10-03 | PASS (I): uygulanmış yerel yollar ve risk odaklı bütünleşik fixture/Chromium regresyonu; engelli özellikler kabul edilmedi |
| T07-14 ve T07-05 | IN_PROGRESS: typed limit/aktif süre strict fixture bağlantısı var, canlı kaynak/production trigger yok |
| T07-12/13 ve T10-05 | IN_PROGRESS: uygulanan yerel güvenilirlik ve ölçüm geçti; provider transient recovery, gerçek memory pressure/Edge F ve tam performans kabulü açık |

## Kök nedenler ve düzeltmeler

- WAITING listeleme ve alarm kontrolü önce her bekleyen kayıt için tekrar store okuyordu. Tek doğrulanmış snapshot ve ortak saat örneği ile pending değerlendirme; süresi dolanlar tek checked mutation/revision. İki WAITING testi liste ve deadline için **3 yerine 1 okuma** (henüz dolmamış durumda), aynı anda expiry tek revision. 100 pasif kayıt/30 liste 30 okuma korunur. Bu yapısal kazançtır; tüm Edge performansı için garanti değildir.
- Strict fixture optional limitKind enum none/length/quota/unknown. Önceki boolean true sözleşmesi quota olarak korunur; açık null/undefined ve çelişkili bool/enum reddedilir. Quota/unknown güvenli müdahale, uzunluk ayrı müdahale nedeni; doğrulanmış explicit length yerel handoff mümkün, yeni gönderim yetkisi değil. In-flight limit hâlâ belirsiz sonuç; sayaç artmaz. Üretim manuel limit beyanı mevcut açık durdurma/devir yolundadır, gerçek limit algılama değildir.
- Etkin süre hesaplaması doğrulanmış same-document strict fixture observation ve delivery proof zincirine bağlandı. Yalnız iki art arda etkin geçerli örnek, en çok 5 sn gap, güvenli saat; uyku/askı/pause/unknown/draft/limit/gap dışı. Aktif süre enabled+time koşulunda mevcut segment store'a checked yazılır; ayrı iş sayacı/timer yok. Eşik hazır rezervasyonu engeller, manuel açık devir sonrası segment activeMs sıfır, toplam korunur. Fixture evidence/observation üretimde çağrılmaz. Gerçek çalışma süresi ölçülmedi.
- Completion proof: 5 sn üstü gözlem aralığı eski stableSince'ı taşımaz, yeni 1.5 sn sabit gözlem gerekir; 75 sn proof watchdog üst sınırı korunur. Uzun aralığın tek başına tamamlanma olarak sayılması önlendi. Başarısız exact cancel ortak storage stop latch; sonraki transfer/start/resume kapalı, global stop doğrulanmadan açılmaz; stale cancel ilgisiz hedefi kilitlemez. Yeni izin/harici bağımlılık yok.

## CI

| Run | Kaynak | Sonuç |
|---|---|---|
| [#37](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53199999950) | a9450bfaee3cfbebd06c76670deb08bf23a38ef3 | 105/105, tüm adımlar PASS |
| [#38](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53200268919) | `f53f39f00a67924ca7df46e8b2274f1f8eb34566` | 108/108, 0 fail, 0 skip; job 164745565735, tüm adımlar PASS |

Önceki 101 grup korunur, 7 yeni grup. Gerçek log: T06 boundary/duplicate/wait/clock, two targets, batch snapshot/cancellation, emergency queued resume/prepare, protection release/restart, suspend/uncertain delivery, v1/v2 migration and backup, 101 transfers/history capacity, strict runtime, wrong scope/stale/queued cancel, typed limit and elapsed, long completion gap, failed cancellation. Chromium T08/T09/T10 DOM integration PASS (gerçek UI, yerel servisler ve sentetik tarayıcı metadata). Gerçek Edge ve canlı sağlayıcı kanıtı değildir.

## Ölçüm

Linux x64 Node v24.24.0 ücretsiz standard runner; 30 iterasyon. #38 100 STOPPED: 30 okuma, ortalama 1.416 ms liste, 501 ms idle CPU 0.758 ms; RSS 53,796,864→62,738,432 bayt, heap 5,186,392→5,307,488 bayt. #37 ortalama 1.022 ms; farklı tek koşular, güvenilir hız artışı yüzdesi çıkarılmaz.

| Yerel senaryo, 30 iterasyon | #38 toplam ms | CPU ms | Okuma |
|---|---:|---:|---:|
| 1 etkin hedef (liste + deadline) | 1.263 | 1.981 | — |
| 2 etkin hedef | 1.493 | 1.606 | — |
| 10 etkin hedef | 5.488 | 7.545 | — |
| 100 STOPPED devir kapalı | 36.043 | 37.673 | 30 |
| 100 STOPPED devir açık (scope kaydı) | 40.177 | 43.572 | 30 |

Son iki satır yalnız veri/validation maliyeti, aktif gerçek devir süresi değil. Process RSS sırasıyla 68,825,088/69,492,736 bayt; süreç toplamı, ek Edge RAM ölçümü değil. #37 aynı rollover çiftinde 24.589/29.265 ms. Gerçek Edge/OS ölçümü ve koruma açık/kapalı F bekliyor. Test ZIP 35 dosya, 219561 kaynak bayt, 75026 ZIP bayt, SHA-256 3e50d19856606f8f631ad702552339786ee971120d4a3fc6c33f1a07664cd952. Dağıtım RC değil.

29/73 kesin AC, 6/12 paket. T07-03/04 BLOCKED, otomatik devir/gönderim ve gerçek saha açık; RELEASE_READY=false.
