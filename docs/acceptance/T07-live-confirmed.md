# T07-08/09/10 — Deneysel onaylı canlı gönderim ve tamamlanma

OLP-001-R07 · 2027-01-02 Türkiye saati · test edilen kaynak `988bfad8e633d5179bb727958e95e73c4da04a35`.

## Teslim edilen işlev

Üretim arayüzünde **Onaylı — deneysel** seçilebilir; start yalnız yerel oturum oluşturur, her gönderim için **Bu komutu onayla ve gönder** açık kullanıcı eylemi ve optional scripting izni gerekir. Otomatik devam ve otomatik devir etkin değildir. Onaylı modda rollover enabled snapshot kabul edilmez; manuel devir/manuel kopyalama korunur.

- Exact tab/chat/origin/scope/window ve native documentId; kullanıcı seçili etkin sekme, otomatik fokus yok. İki fresh başlangıç kontrol örneği, session READY ve değişmez komut doğrulanır. İlk ve son native grant, exact extension sender/tab/frame/document/route ve tekil operation ID ile bağlanır; her biri bir kez, taze örnekten en çok 5 sn, saat sapması en çok 2 sn. AWAITING_EVIDENCE kalıcı rezervasyonu önce yapılır. Yalnız boş editöre kullanıcının kendi komutu eklenir; dolu/unknown/attachment taslağı korunur. Normal etkin send kontrolüne tek click; hiçbir tekrar, gizli API, token, çerez, limit aşma veya otomatik model/chat oluşturma yok. Native commit grant sonrası işlemi fiziksel olarak geri almak garanti edilemez; stop veya belirsizlikte tekrar yok. İptal ilk grant sonrası gerçekleşirse kendi komutu taslakta kalabilir, silinmez.
- Son iki görünür turn kimliği, yeni user turn ve kendi onaylı komutunun tam eşitliği yalnız sayfa içinde kontrol edilir. User metni dışarı çıkmaz; assistant yanıt gövdesi, sohbet geçmişi veya çıktı metni okunmaz. Yeni assistant turn ID ve gözlenen generation, dar bitiş action kontrolü ve 1.5 sn stabil fresh observation gerekir. Mevcut delivery-evidence ve T06 tek kalıcı sayaç kullanılır. Eski user regeneration, yanlış prompt, missing generation, yeni/başka assistant, belirsiz DOM, stop, timeout veya kesinti count üretmez.
- Yalnız pending aktif operasyon için 1 sn salt okunur native observation; 10 dk üst sınır; önceki gap/clock/response start proof sınırları korunur. Kullanıcı trusted stop/send/edit/regenerate ve composer input/Enter müdahale işaretleri sayfa içinde geçici, içerik kaydı yok. Native cleanup/pagehide/TTL, iş sonunda active map temizlenir; aynı master duplicate bloke, en çok 10 eşzamanlı işlem. Worker restart, permission, offline veya document değişimi yeni gönderim yetkisi vermez. Kalan gerçek DOM ve Edge davranışı F testinde görülmelidir; kısa yanıt generation gözlemi kaçarsa, copy action veya metadata desteklenmiyorsa güvenli belirsizlik oluşur. 10 dk üzeri çalışma bu deneysel modda belirsiz kalır.
- UI runtime exact message schema ve ayrı document-bound grant handshake. Üretim syntheticEvidence/syntheticContinuation kullanmaz. Yeni permission veya dependency yok, önceki optional scripting dar kullanılır. Önceki T10 güvenlik kaydı önceki sürüm içindir; yeni yüzey risk odaklı kaynak incelemesi, exact grants, static no-network ve test ile kontrol edildi; bağımsız tarama ve gerçek saha yok.

## CI

[Foundation CI #48](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53208066679): 133/134 Node; tamamlanmış oturum için gereksiz native preflight fixture ikinci girişim assertion'ı. Session durum/preview kontrolü öne alındı; güvenlik kriteri gevşetilmedi.

[Foundation CI #49](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53208215341): 134/134, tüm adımlar PASS.

[Foundation CI #50](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53208460206): kaynak `988bfad8e633d5179bb727958e95e73c4da04a35`, job 164771527127, **135/135 PASS**, fail 0, skip 0. Chromium DOM, performans ve deterministik ZIP PASS. Önceki 129 test korunur, 6 yeni grup (5 controller + 1 static). Node proof: reservation-before-click, exact sender/doc, duplicate, occupied draft, mismatched text, old user, missing generation/completion, canceled grant, expired grant, existing wait/count and no synthetic authority. Chromium: gerçek DOM textarea/send click ve korunmuş taslak; metadata-only response action, ayrı synthetic native transport; mevcut UI/handler/controller uçtan uca start (send değil), explicit approved send, tek count ve COMPLETE. **Gerçek ChatGPT sayfası, gerçek hesap veya gerçek Edge extension API testi değildir.**

Test ZIP 37 dosya, 254440 kaynak bayt, 86797 ZIP bayt, SHA-256 c69b9d8407b0d6f5268c3207b31b2972d4c26d6b17de4b8cc17d30072441461f. Dağıtım RC değil.

## Kabul

T07-08/09/10 IN_PROGRESS, T07-03 formal BLOCKED (experimental implementasyon var, gerçek izinli mekanizma/field uygunluğu teyit edilmedi), T07-04 BLOCKED. Gerçek teslim/yanıt kanıtı saha testine bağlı; 32/73 kesin AC, 6/12 paket. Yazılı izin belgesi görülmedi. RELEASE_READY=false.
