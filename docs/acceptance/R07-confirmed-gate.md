# R07 — Bağımsız onaylı gönderim kapısı

2027-01-02 Türkiye saati · kaynak `4d6703c495686e9755ee924c0c71962a1e36e71e`.

## Kök neden ve düzeltme

Önceki üretim bağlantısında otomatik tercih default-off olmasına rağmen confirmed gönderim yeteneği sabit true idi. Kullanıcının uygunluk bekleyen canlı özelliklerin kapalı kalması isteğiyle uyumsuzdu. Ayrı `ol.features.confirmed.v1` kaydı (eksik/bozuk = false), açık kullanıcı teyidi ve isteğe bağlı scripting izniyle iki bağımsız tercih eklendi. Tercih, izin belgesi veya oturum başlatma değildir. Mevcut otomatik kaydın şeması korunur, iki tercih birbirini açmaz. Yedek/sohbet snapshot dışında.

- Üretim session writer, target capability, UI ve live-send guard her işlemde aynı dinamik confirmed tercihini kullanır; mode-specific native iptal. Disable, READY/WAITING confirmed kayıtları PAUSED yapar; bekleyen gönderim INTERVENTION_REQUIRED/UNCERTAIN_OUTCOME. Açmak oturumları yeniden başlatmaz. Manuel ve otomatik mod ayrı kalır. İzin kaybında iki canlı gate kapatılır. Fiziksel olarak yapılmış click geri alınamaz; belirsizlikte tekrar yok. Disable storage write doğrulanmazsa çalışan worker'da kapalı kalır; kalıcı durum kullanıcı tarafından tekrar kontrol edilmelidir.
- [Foundation CI #60](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53225992737), job 164827619628, 159/159 PASS, 0 fail, 0 skip. Chromium DOM, performans ve deterministik ZIP PASS. 3 yeni Node grup, UI fixture'da iki tercih varsayılan kapalı ve açık confirmed enable sonrası önceki gönderim akışı. Test ZIP 40 dosya, 284210 kaynak bayt, 95938 ZIP bayt, SHA-256 `8dd18393091fa7500ebe60901fe1e6b4367cda08994201513ad3307d1a26f09b`. Yeni izin/bağımlılık yok. Gerçek Edge/ChatGPT saha veya izin teyidi değil.

## Sağlayıcı devir araştırması (kamu belgeleri, 2027-01-02 erişim)

- https://help.openai.com/en/articles/20001639-why-does-chatgpt-say-context-window-full-or-chat-memory-full — Free bağlam dolu bildiriminde sunulursa özetli yeni sohbet seçeneği; ücretli plandaki conversation maximum length için önceki yanıt üzerinden branch, fakat uzun dal tekrar dolabilir. Aynı özellik veya sabit erişilebilir DOM tüm planlar için doğrulanmadı.
- https://help.openai.com/en/articles/10169521-projects-in-chatgpt — proje içindeki dallanma, proje bağlamı ve ayar/plan bağımlılığı. Proje üyeliği tek başına eksiksiz bağlam devri kanıtı değildir.
- https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq — özetli yeni sohbet sunulursa bazı bağlam taşınabilir; kullanım kotası ayrı. Bu belgeler otomatik erişim izni veya bütün bağlamın taşındığı kanıtı değildir.

Bu nedenle gerçek creation/context adapter yazılmadı; otomatik devir üretimde kapalı, önceki yerel fixture korunur. Onaylı ve otomatik gönderim yeni kaynakta varsayılan kapalı; mevcut dev-rc.1 dosyası değişmedi ve yeni dağıtım yapılmadı. Kullanıcı yazılı teyit gelmeden mevcut deneysel gönderimi kullanmamalı. 39/73 kesin AC, 7/12 paket, RELEASE_READY=false.
