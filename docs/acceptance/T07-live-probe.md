# T07-08 — Tarayıcı canlı kontrol ön geliştirmesi

OLP-001-R07 · 2027-01-02 Türkiye saati · test edilen kaynak `6b36af48118a4a9ef286e2920ea6dc1218012156`.

## Kapsam ve sınır

Kullanıcı tarayıcı entegrasyonunu seçti, kişisel kullanım için telefon teyidi aldığını bildirdi ve yazılı belgeyi daha sonra göndereceğini belirtti. Belge görülmedi veya doğrulanmadı. Bu kayıt izin belgesi değildir; sınırsız yetki, kullanım sınırı aşımı veya diğer koşulların kaldırılması varsayılmaz.

- Mevcut kontrol merkezindeki **Canlı kontrolü oku** düğmesi, yalnız açık kullanıcı eylemiyle yeni optional `scripting` iznini talep eder. Zorunlu izinler, iki dar ChatGPT host kapsamı ve CSP değişmedi.
- Tek `executeScript` çağrısı, ISOLATED, frame 0, exact native tab/chat/scope önce ve sonra, içeride izinli origin ve exact route. Yalnız görünür composer/send/stop kontrolleri, dört izinli enum: UNKNOWN, GENERATING_HINT, SEND_CONTROL_ENABLED, SEND_CONTROL_DISABLED. Sonuç `authority:"NONE"`. Kontrol durumu yanıt bitişi, teslim veya hazır gönderim kanıtı değildir; taslak boşluğunu dahi ölçmez. Same-URL document continuity/gerçek provider lifecycle henüz kurulmadı.
- Mesaj, yanıt, sohbet geçmişi, taslak değeri, token, çerez, gizli API yok; DOM mutasyonu, click/submit, sürekli listener/timer, kalıcı log veya otomatik işlem yok. Mevcut manuel hazırlama, sayaç ve devir motoruna işlem yetkisi verilmez. Yanlış scope, izin kaybı veya çelişen kontrol hata/UNKNOWN.
- T10 yeni dar injection yüzeyi: tek production scripting sink, exact function/top-frame, optional permission, no arbitrary injection/no network statik testi. Mevcut local UI authorized handler ve exact field allowlist. Bağımsız tarama ve gerçek Edge davranışı doğrulanmadı. Önceki no-injection raporu önceki kaynak için geçerlidir; burada dar kullanıcı kontrollü istisna var.

## CI

| Run | Sonuç |
|---|---|
| [#44](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53205437592) | 126/127 Node; statik regex target nesnesi kapanış ayracını atlamıştı. Test gerçek exact izolasyon şekline düzeltildi, şart gevşetilmedi. |
| [#45](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53205532144) | `6b36af48118a4a9ef286e2920ea6dc1218012156`, 127/127 PASS, fail 0, skip 0; job 164762243357, Chromium DOM, performans ve ZIP PASS. |

Chromium fixture gerçek DOM kontrolü (enabled/disabled/generating/wrong route) ve ayrı sentetik native transport + mevcut UI/handler; probe oturum başlatmaz/saymaz. Node unit exact target/permission/result allowlist/changed scope/foreign document ve statik izolasyon. Gerçek ChatGPT sayfası veya Edge extension API saha testi değildir.

36 test ZIP dosyası, 79086 bayt, SHA-256 7f3ad68e097a2a12842fd453155a30d8ef2c790c4a762e8f5bfac6202428d2e6; dağıtım RC değil.

T07-08 IN_PROGRESS; T07-03/04 BLOCKED, T07-09/10 gerçek gönderim/teslim ve tamamlanma yok, otomatik devir yok. 32/73 kesin AC, 6/12 paket. RELEASE_READY=false.
