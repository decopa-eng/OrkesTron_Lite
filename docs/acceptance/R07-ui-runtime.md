# R07 — T08-07 ve T07-16–20 manuel devir arayüzü/runtime

2027-01-01 · OLP-001-R07 · kaynak `b65a18f364336499621b7bb2576bc634a5537042`.

## Kabul

T07-16–20 ve T08-07: IN_PROGRESS. Uygulanan manuel yerel yollar U/I PASS; gerçek Edge F, sağlayıcı proje/bağlam kanıtı, canlı otomatik yöntem ve canlı tetikler açık. T07-14/T06-02 etkin süre ve limit bağlama, T07-05 canlı limit hata sözleşmesi açık. Önceki 27/73 kesin AC, 5/12 paket değişmez; test sayısı kabul sayısı değildir.

## Uygulama ve inceleme

- Production background mevcut sessions/chat-targets servisinde explicit manualRollover=true. Yalnız manuel hazırlama + kullanıcı kontrollü devir; auto/confirm gönderim ve otomatik devir BLOCKED. Yeni zorunlu izin/harici bağımlılık yok. Exact sender/schema ile reserve/commit/cancel UI mesajları; sağlayıcı içeriği, gizli API, chat oluşturma veya gönderim yok.
- Mevcut gelişmiş ayar: kapalı varsayılan, length/turn/time, geçerli pozitif güvenli değer, onaylı yöntem; auto seçeneği disabled. Etkin olmayan alan son geçerli değerini korur; geçersiz giriş aria-invalid ve başlangıç bloke, tetik kapatılınca kurtarılır. Genel varsayılan mevcut düğmeyle, tek toplam hedef, tahmini sohbet/devir ve segment/kalan değerleri. Aktif snapshot sabit. Canlı tetiklerin hazır olmadığı açıkça yazılır.
- Kullanıcı güvenli durum teyidiyle yerel rezervasyon; kota/bilinmeyen limit seçilirse ayrı yerel stop, yeni devir yok. Kullanıcı aynı kapsamda yeni sohbeti açar ve bağlamı aktarır. Pending bölüm açık kaynak satırından bağımsız; aday listesi izinli native route, önceki/açık eski aday ve kayıtlı checkpoint dışlama. Taze revision ve üç açık teyit (yeni sohbet/kapsam, bağlam, güvenli durum); aday/yenilemede teyit sıfır, otomatik seçilmiş aday yok. Aktarım aynı master ID/count/settings/text ile PAUSED, açık resume şartı, copy NOT_SENT. Eski gerçek sohbet korunur. Teyit kullanıcı beyanıdır; model anlama, gerçek proje üyeliği ve yeni sohbet yaratılması sağlayıcı tarafından kanıtlanmış değildir.
- Exact cancel kaynak/master/devir ID ile, eski iptal yeni oturumu durduramaz. İzin/listeme kaybında yalnız yerel pending iptali gösterilir; aday ve commit yok. Başlangıç scope kalıcı; ilk devirden önce değişirse prepare/transfer kontrolü, yeni hedefte resume/prepare mevcut scope doğrulaması. Kuyruktaki master/operation ID çağrı anında kaydedilir; iptal başlamamış transferi durdurur, commit sürerken durdurma varsa yeni hedef de durur. Saha yarışları gerçek Edge'de ayrıca doğrulanacak.
- Bağlam metni çıkarılmaz veya saklanmaz, kullanıcı kendi devir kaydını aktarır. Mevcut yerel sayaca manuel gönderim, bağlam ve sohbet yaratma eklenmez. Manuel modda doğrulanmış tur/süre/limit sinyali bulunmadığı için bu koşullar yalnız tercih/saf hesap olarak saklanır; otomatik tetikleme veya süre ölçümü yapılmış sayılmaz.

## CI

| Run | Kaynak | Sonuç |
|---|---|---|
| [#34](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53198531022) | a18a584513289123d0b6dd37e61d2342408f6b3e | 99/99, tüm adımlar PASS |
| [#35](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53198856972) | a8f15a77818fd08b0c6fdac74b2ae42843751e05 | 100/100, tüm adımlar PASS |
| [#36](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53199166326) | `b65a18f364336499621b7bb2576bc634a5537042` | 101/101 PASS, fail 0, skip 0; job 164742058125 |

Gerçek Chromium DOM fixture mevcut arayüz, gerçek yerel servis/handler ve sentetik native tabs/power. Eski 98 Node grup korunur, 3 yeni grup: explicit capability, authorized/strict runtime ve stale cancel, ilk scope ve queued cancel. Chromium senaryosu: manuel enable, geçersiz interval ve koşulu kapatarak kurtarma, reservation, kapalı kaynak, explicit aday ve üç teyit, tek checkpoint/0 count, açık resume/stop, izin kaybında yerel cancel, eski 7 UX akışı ve 320/640 layout regresyonu. Gerçek Edge/Windows veya canlı ChatGPT testi değildir. Performance adımı success, ölçüm T10 R06/R07 bütünleşik kabulüne açık. Test ZIP 35 dosya, 215007 kaynak bayt, 73840 ZIP bayt, SHA-256 1d212f504fc99b3ec53f4aa8b9e25d60beef0b2038ca51b8b1882479e34e67e6. Dağıtım RC değil.

RELEASE_READY=false. T07-03/04 BLOCKED, gerçek otomatik devir ve sağlayıcı tetik uygunluğu açık. 27/73, 5/12.
