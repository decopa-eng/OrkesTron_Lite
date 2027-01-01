# T07-08 — Belge bağlı tarayıcı kontrol gözlemi

OLP-001-R07 · 2027-01-02 Türkiye saati · kaynak `e878b3717c4b449f857db1e08da650b7b0cd36e1`.

Kök neden: önceki tek snapshot yalnız sohbet URL/route ve pencereyi karşılaştırıyordu; aynı URL'de yeniden yüklenen farklı belge ayırt edilemiyordu. İki explicit örnek ve tarayıcı tarafından verilen native documentId ile ikinci çağrı aynı belgeye sabitlenir. Chromium API sözleşmesi: https://developer.chrome.com/docs/extensions/reference/api/scripting (documentId/documentIds Chrome 106+).

- Exact origin ve route/scope/window/chat kimliği önce, ara ve sonda doğrulanır; ilk çağrı frame 0, ikinci aynı documentIds. Native documentId yok/uyuşmazsa reddedilir. ID yalnız işlem belleğinde, UI, log veya store'a çıkmaz.
- İki kontrol örneği arasında mevcut STABLE_MS=1500, MAX_SAMPLE_GAP_MS=5000 ve 2000 ms saat sapması sınırı. Aralık dışında UNKNOWN. Eşleşen iki örnek kesintisiz kararlılık veya yanıt tamamlanması kanıtı değildir; kontrol değişikliği sadece ipucu. İlk UNKNOWN ikinci sorgu üretmez.
- Navigation/loading/frozen/discarded, close/replacement, host/scripting permission revoke ve offline, yürüyen gözlemi geçersiz kılar. Aynı tab mükerrer istek reddedilir; en çok 10 eşzamanlı farklı tab, işlem sonunda bellek temizlenir. Açık kullanıcı isteği dışında timer/poll/işlem yok. Yeni izin/bağımlılık yok.
- TR/EN anlık karşılaştırma görünümü; refresh/target change temizler. Mesaj ve taslak değeri okunmaz, DOM mutasyonu/gönderim yok. Mevcut response-monitor ve tek sayaç sentetik kanıt sözleşmesini korur; kontrol örneği authority NONE, üretim gönderim/teslim/turn grant değildir.

## CI

[Foundation CI #46](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53206276328), job 164764603409, 129/129 Node PASS, 0 fail, 0 skip; Chromium DOM, performans ve ZIP PASS. Önceki 127 test grubu korunur (iki probe grubu genişletildi, iki yeni grup). Aynı URL belge değişimi, scope/origin/window, eksik documentId, yabancı origin, clock/gap, invalidation/permission/duplicate, strict enum ve no-mutation static kontrol. Chromium gerçek DOM fixture ve ayrı sentetik native injection transport; **gerçek Edge extension API veya gerçek ChatGPT sayfası testi değildir**.

Test ZIP 36 dosya, 234416 kaynak bayt, 80201 ZIP bayt, SHA-256 c86ee2ef4dc7cfacdceaed06d79cbd099d326fc8921a3c634f7fda812bee52e8. Dağıtım RC değil.

T07-08 IN_PROGRESS; tamamlanma/teslim/otomatik gönderim ve devir açık. Native API davranışının gerçek Edge saha doğrulaması, yazılı teyit kapsamı ve canlı uygunluk bekliyor. 32/73 kesin AC, 6/12 paket; RELEASE_READY=false.
