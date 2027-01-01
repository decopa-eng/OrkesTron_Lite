# T07-12/13 — Sınırlı metadata kurtarması ve olay birleştirme

OLP-001-R07 · 2027-01-02 Türkiye saati · test edilen kaynak `3a6db2ab5faac59d6cdc1550b1032b90258c7c1e`.

## Kusur ve düzeltme

- Geçici native tab discovery hatası önce tüm etkin sohbetleri hemen müdahaleye alıyordu. Yalnız salt okunur browser metadata discovery, CONNECTION_LOST/UNKNOWN_STATE için etkin ve halted olmayan oturum varsa en çok iki ek deneme: 250 ms ve 750 ms bekleme (toplam en çok 1000 ms planlı bekleme; native çağrı süresi hariç). Yeni UI veya sağlayıcı gönderimi, devir yaratma, kota, izin reddi veya durdurma için retry yok. Başarılı fresh discovery aynı sağlıklı hedefleri korur; eşik sonunda müdahale, pasif durumda tek deneme. İlk discovery hatası bekleyen devir onayını geçersiz kılar, düzelmiş metadata yeni işlem yetkisi değildir. Offline sırasında gelen native sonuç READY kanıtı değil; offline/reconnect testinde açık resume gereksinimi korunur. Bu tarayıcı metadata watchdog'udur, canlı ChatGPT sunucu sağlığı algılaması değildir.
- Bir burst içindeki her tab event ayrı scan kuyruğuna giriyordu. İlgili metadata olayları en çok 500 ID ile tek queued scan'a birleştirilir; çalışan scan sırasında gelenler tek takip scan'ına gider. Başlık-only olayları scan oluşturmaz. 100 eşzamanlı test olayı eski yolun 100 sorgusu yerine 1; takip burst ayrı tek sorgu. Bu belirli sentetik keşif yolu için okuma azalmasıdır; native protection olaylarının tamamı veya gerçek Edge CPU/RAM ölçümü değildir.
- Rollover uncertain/capacity ve settings size hataları mevcut anonim allowlist'e alındı; URL/sohbet kimliği veya metin tanılamaya yazılmaz. Yeni izin/dependency yok. Plan üst başlığı güncel paket tablosuyla 6/12 olarak eşitlendi.

## Doğrulama

[Foundation CI #43](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53203900666), job 164757062069, kaynak `3a6db2ab5faac59d6cdc1550b1032b90258c7c1e`: completed/success; **124/124 Node PASS**, fail 0, skip 0. Önceki 120 grup ve 4 yeni grup: bounded active recovery/exhaustion/permission/idle; event burst/follow-up/title-only; disconnect during retry; anonymous capacity diagnostics. Chromium DOM integration PASS, performans ve deterministik test ZIP adımları PASS. Ücretsiz standard Ubuntu runner. Linux x64 Node v24.24.0, 100 STOPPED/30 liste: 30 okuma, ortalama 1.499 ms; idle 501 ms/CPU 1.046 ms. Tek koşu, gerçek Edge hız kazanımı iddiası yok. Test ZIP 35 dosya, 226184 kaynak bayt, 77126 ZIP bayt, SHA-256 e35dbde91e47e1a94c58ff9860ecca03bde570011e52bd502333b43e4a85863c. Gerçek RC artefaktı değil.

T07-12/13 IN_PROGRESS: yerel tamamlanabilir watchdog/event kanıtı ilerledi; gerçek sağlayıcı transient recovery, bellek baskısı/OS/Edge F ve kalan canlı tetik/gönderim kanıtı yok. T07-03/04 BLOCKED. Yeni tam AC PASS yok; 32/73 ve 6/12. T11 eksik geliştirme RC için mevcut yerel kapı ve açık kullanıcı kararı şartı korunur. RELEASE_READY=false.
