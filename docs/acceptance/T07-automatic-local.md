# T07-04/11 — Otomatik devam yerel bütünleşik zinciri

OLP-001-R07 · 2027-01-02 Türkiye saati · kaynak `a139cb9c8bb914001f5d684843e90d747c1bb574`.

## Uygulama

- Yerel explicit arm, exact master/tab/chat/origin/scope/window/document ve ilk tamamlanmış turn binding'i, değişmez prompt, limit ve ayar snapshot'ı. Başlangıçta fresh read-only sample; her yeni gönderim öncesi mevcut iki fresh preflight, aynı belge ve önceki doğrulanmış user/assistant turn zorunlu.
- Mevcut live-send tek normal UI gönderim ve exact grant, kalıcı reserve, delivery-evidence ve tek sayaç kullanılır; ayrı gönderim motoru/sayaç yok. Yeni doğrulanmış tamamlanma sonrası WAITING, mevcut session-clock ve minimum gecikme. Hedefe ulaşınca lease temizlenir. Rollover enabled auto snapshot desteklenmez.
- Tek yerel alarm optional recheck callback'ine bağlanan fixture. Pump tek başına gönderim yetkisi değil; yalnız in-memory explicit lease ve fresh preflight geçerli. İlk arm sonrası 5 sn, planlı bekleme sonrasında 75 sn aşım veya saat sapması fail-closed. 1 dk/1 sa/24 sa/72 sa ilk arm sonrası stale wake reddi. Worker reconstruction yetkiyi yeniden yaratmaz.
- En çok 10 kayıt, iki eşzamanlı slot; bir hedefte tek iş, tamamlanan hedef sıranın sonuna taşınır. Üç hedef ve iki slot testinde arızalı hedef diğerlerini durdurmaz. Exact cancel, busy/retiring fence; eski job aynı key yeniden arm edilmeden önce temizlenir ve yeni lease'i bozamaz. Yeni izin/dependency/polling timer yok.
- **Üretim otomatik modu açılmadı.** Background coordinator'ı instantiate etmez, recheck callback yok, liveAutomatic/automaticEnabled varsayılan false, capability BLOCKED. Static test bunu korur. Gerçek otomatik gönderim, gerçek Edge alarm çözünürlüğü/worker davranışı, uygunluk ve otomatik devir kanıtı yok. Bu yerel entegrasyon, kullanıma hazır otomatik mod veya gerçek sağlayıcı testi değildir.

## Doğrulama

| CI | Kaynak | Sonuç |
|---|---|---|
| [#54](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53216143977) | 0c854ec7190bd340d5277033b6824feea228d53b | 144/144, tüm adımlar PASS |
| [#55](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53216364726) | `a139cb9c8bb914001f5d684843e90d747c1bb574` | 146/146 PASS, fail 0, skip 0; job 164796622247; tüm adımlar PASS |

Önceki 140 test korunur, 6 yeni grup: iki tur gerçek yerel oturum/kanıt motoru ve tek alarm fixture, disabled production gate, stale wake/identity/turn, exact cancel/reconstruction, üç hedef bounded queue/failure isolation, canceled job rearm race. Native transport ve ChatGPT DOM sentetik; mevcut Chromium UI/DOM regresyonu PASS. Gerçek Edge/ChatGPT saha değildir.

Linux Node v24.24.0, 100 STOPPED/30 liste: 30 okuma, mean 1.126 ms, idle 501 ms/CPU 1.014 ms. Gerçek Edge ve aktif otomatik CPU/RAM ölçümü değildir. Test ZIP 38 dosya, 266809 kaynak bayt, 91083 ZIP bayt, SHA-256 30169427e2d341ef9bc355b25ff2c2425bc9e435e83bc836bb028dc69978b956; dağıtım RC değil.

T07-04 BLOCKED, T07-11 IN_PROGRESS; canlı mekanizma ve gerçek saha açık, otomatik devir ayrı. 32/73 kesin AC, 6/12 paket. RELEASE_READY=false.
