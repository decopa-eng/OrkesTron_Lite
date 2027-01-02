# R08 — Kritik canlı otomasyon ve akıllı devir araştırması

2027-01-02 Türkiye saati · araştırma referansı `a4583e69565b7967b489291b77fbdb07647f4828` · kullanıcı uygulama onayı mevcut.

## Sonuçlar

- Normal yeni sohbet açmak teknik olarak mümkün; sıradan yeni sohbet eski bağlamı otomatik taşımaz. ChatGPT'nin Free bağlam dolu bildiriminde sunulursa özetli yeni sohbet seçeneği, ücretli plan conversation maximum length için önceki yanıttan branch seçeneği belgelenmiştir. Tüm planlarda sabit düğme/DOM veya tam bağlam garantisi yok. Dallanma önceki mesajları taşıyabilir ve yeniden uzunluk sınırına ulaşabilir. Proje hafızası ayar/plan bağımlı, tek başına iş durumunun eksiksiz aktarıldığını göstermez.
- En güçlü uzun süreli geliştirme yaklaşımı: kullanıcı tarafından yetkili depoda güncel WORK_PLAN.md, STATE.json, HANDOFF.md, AGENTS.md, son SHA. Yeni ajanın referansa erişimi ve dosyaların güncelliği doğrulanmalı. Bu dosyalar örnek sözleşme, her depoda var kabul edilmez. Modelin içeriği anladığı sırf URL/receipt ile iddia edilemez.
- Chromium MV3 normal worker sonlanması ve gerçek tarayıcı/uzantı restart ayrı; native alarm kesin zaman veya OS wake garantisi değil. Mevcut kodda worker init READY/WAITING pause, in-memory auto lease kaybı ve protection release var. In-flight grant saklanmamalı. Önce güvenli sınır lease ve tek tüketim; ardından üretim bağlantısı ve test. Browser-session storage kullanımı, mevcut local store master ve count ile uyumlu olmalı.
- Mevcut live-send aktif sekme şartı, limit:false gözlemi (alert görüldüğünde genel güvenli duruş), 10 dk üst sınır, blank initial turn yok, rollover enabled live snapshot reddi. Otomatik rollover reserve/transfer yalnız fixture. R08 plan alt kabulü bu eksikleri ayrı ayrı kapsar.
- Tetik: uzunluk/tur/etkin süre OR, completion ve stop önceliği, kota/unknown duruş; 100/10 = 10 sohbet, 9 devir; hazırlık/bağlam tur sayılmaz. Gerçek kullanım sınırı kasıtlı tetiklenmez.
- Ayrı confirmed/auto gate default-off mevcut, rollover gate eksik. Kullanıcı yazılı kapsamın geniş olacağını bildirdi; belge görülmedi, bu kayıt yetki doğrulaması değildir. Geliştirme sürer; uygunluk ve gerçek saha ayrı. Kodda gizli API, model çıktı/geçmiş çıkarımı, koruma/limit aşımı yok.

## Kaynaklar (önceki araştırma, kamu belgeleri)

- https://help.openai.com/en/articles/20001639-why-does-chatgpt-say-context-window-full-or-chat-memory-full
- https://help.openai.com/en/articles/10169521-projects-in-chatgpt
- https://help.openai.com/en/articles/9275245-chatgpt-free-tier-faq
- https://openai.com/policies/terms-of-use/
- https://developer.chrome.com/docs/extensions/develop/concepts/service-workers/lifecycle
- https://developer.chrome.com/docs/extensions/reference/api/storage
- https://developer.chrome.com/docs/extensions/reference/api/alarms
- https://developer.chrome.com/docs/extensions/reference/api/tabs
- https://developer.chrome.com/docs/extensions/reference/api/scripting

İlgili kaynak: src/services/{sessions,automatic-continuation,local-scheduler,protection,feature-gate}.js; src/adapters/chatgpt/{live-send,tabs}.js; src/core/{rollover-policy,rollover-transfer,rollover-evidence}.js. Kanonik alt kabul sırası WORK_PLAN.md §8C. 12 paket/73 AC korunur; 39/73 PASS, 7/12 PASS. Araştırma yeni saha veya kod doğrulaması değildir.
