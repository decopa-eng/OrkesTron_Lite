# T07-08/09/10 — Kısa yanıt ve editör güvenilirliği

OLP-001-R07 · 2027-01-02 Türkiye saati · kaynak `0c7446daff67739011199d83a5a1131d96c7d520`.

## Somut kusurlar ve düzeltmeler

- Bir saniyelik native örnekleme aralığında kısa generation başlangıcı kaçabiliyordu. Tek onaylı işlem için belgeye bağlı transient MutationObserver yalnız ilgili control/turn metadata childList/attribute değişikliklerini değerlendirir; characterData gözlenmez, model yanıt metni okunmaz. Gerçek generation örneği yalnız yeni assistant ve yeni own-user ID, tam kendi komutu eşitliği, boş taslak, normal stop kontrolü ve açık işlem bağı varsa kaydedilir. Background örneklemesine eşleşen turn ve taze age/clock sınırında taşınır; eski/başka turn veya yalnız bitiş işareti yeterli değildir. Mevcut delivery-evidence stable completion ve kalıcı tek sayaç korunur. Bu, tüm çok kısa yanıtları yakalama garantisi değildir; observer callback öncesi oluşup kaybolan işaret, desteklenmeyen DOM ve eksik proof güvenli belirsizlik olarak kalır.
- İlk async grant öncesi kullanıcı müdahale fence kuruluyor. Focus sonrası boş taslak ve aynı baseline user/assistant yeniden doğrulanıyor; yeni taslak korunur. Başlangıç ve final'de önceki assistant için dar bitiş kontrolü de gerekir. Contenteditable seçim yalnız editör içinde collapsed ise native insertText; kendi senkron insertion input olayına dar istisna, daha sonraki input/Enter/click müdahalesi engeli korunuyor. Exact komut, tek native commit, mevcut 5 sn grant sınırı ve tek click değişmedi. Başarısız pre-click yolunda transient kaynaklar temizlenir; bitiş/iptal/pagehide/10 dk TTL cleanup. Belirsiz gönderim yeniden denenmez.
- Yeni permission, runtime dependency, network endpoint, model çıktı çıkarımı veya otomatik gönderim/devir yok. Gerçek Edge/ChatGPT hesabı ve yeni DOM varyantları test edilmedi.

## Doğrulama

| CI | Kaynak | Sonuç |
|---|---|---|
| [#51](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53213649780) | 1f92d2e02cb0f6614bb4b1b9be6d5b9ae8a63e72 | 137/137; tüm adımlar PASS |
| [#52](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53213811707) | `0c7446daff67739011199d83a5a1131d96c7d520` | 137/137 PASS, fail 0, skip 0; job 164788529753; tüm adımlar PASS |

Önceki 135 grup korundu, 2 yeni Node grup: kısa generation ve stable new-turn completion; yanlış/stale/clock-shifted capture reddi. Gerçek Chromium DOM fixture: textarea ve contenteditable native editor insert, tek onaylı send, kısa generation callback, completion metadata ve focus-time yeni taslak korunması. Gerçek UI/handler/controller fixture önceki onaylı akışı da korur. Native extension transport ve ChatGPT DOM sentetik; gerçek Edge/ChatGPT saha değildir.

#52 test ZIP: 37 dosya, 258212 kaynak bayt, 87994 ZIP bayt, SHA-256 dcdcc5f70afd02c3aae17b4717e5460ba73455e4024d1c1cc3456b39a092b934. Gerçek dağıtım RC değil. Linux Node v24.24.0 100 STOPPED/30 liste: 30 okuma, ortalama 1.728 ms; idle 501 ms/CPU 0.381 ms. Bu ölçüm aktif observer veya gerçek Edge CPU/RAM ölçümü değildir.

T07-08/09/10 IN_PROGRESS, T07-03/04 BLOCKED; gerçek izinli mekanizma ve saha açık. 32/73 kesin AC, 6/12 paket; RELEASE_READY=false.
