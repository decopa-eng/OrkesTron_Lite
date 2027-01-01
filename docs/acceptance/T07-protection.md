# T07-06/07 — Smart Tab Protection ve isteğe bağlı sistem uyku koruması

2027-01-01 · OLP-001-R06 · kaynak commit `a007e2a25b6fa1271f01785f7dad2ffd6a95529c`.

| Kabul | Yerel kanıt | Genel durum |
|---|---|---|
| AC-T07-06 | Seçili doğrulanmış hedefte native autoDiscardable, kalıcı sahiplik niyeti/readback, önceki true geri yükleme, önceden false ve dış override'a dokunmama, iki hedef izolasyonu, izin/kimlik/kapanış/worker/browser epoch ayrımı, uyku ve belirsiz geri yükleme uyarısı; mevcut DOM arayüzü | IN_PROGRESS — S/U/I PASS, F NOT_TESTED |
| AC-T07-07 | Varsayılan kapalı opt-in, optional power izni, tek system isteği, aktif hedef paylaşımı, son hedef ve stop/izin/tercih kapanışında release, worker yeniden yaratmada otomatik arming yok, API çalışma sırasında verilir/alınır, native çağrı fixture ve görünüm tercihi | IN_PROGRESS — S/U/I PASS, F NOT_TESTED |

## CI

İlk kaynak 3be7cd7968dfe0f61c1f6417fbdedeff011d9189, [CI #21](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53190036205) success. Son kaynak `a007e2a25b6fa1271f01785f7dad2ffd6a95529c`, [Foundation CI #22](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53190218127) · job 164713620296 · standard ücretsiz Ubuntu runner. GitHub API completed/success, gerçek log Node 65/65 PASS, 0 fail, 0 skip. Önceki 59 test korundu, 6 yeni grup. `node tests/ui-browser.mjs` Chromium DOM integration PASS; gerçek arayüz ve yerel servis, sentetik native tabs/power/permission. Performans ve paket referans adımları success.

## Uygulama ve inceleme

- `src/services/protection.js` tek seri sahiplik hizmeti. Açık start/resume ile yalnız seçili doğrulanmış tab; diğer görünüm/başka siteye otomatik transfer yok. İzinli metadata ve taze tab kimliği şart. Önceden false olan değer sahiplenilmez. OrkesTron true→false değişimi önce yerel niyet kaydı, hemen önceki native okuma, native update ve readback ile takip eder. Son etkin oturum/pause/stop/engelde bırakılır; dışarıdan true yapılırsa aynı bağ otomatik yeniden edinmez. Global acil stop tüm koruma bağlarını temizler. Depolama veya izin hatasında power bırakma ve doğrulanabilen tab restore denenir.
- `storage.session` epoch + küçük yerel sahiplik kaydı; worker yeniden yaratıldığında aynı tarayıcı oturumunun doğrulanabilen eski kayıtları geri yüklenir. Tarayıcı oturumu değişmişse eski ID'ye yazılmaz, uyarı kalır. Farklı hedefe geçilmişse eski değeri körlemesine yazma yok. Native Tabs API atomik karşılaştır-yaz sunmadığından son okuma ile yazma arasındaki çok dar gezinme yarışı tamamen ortadan kaldırılamaz; readback ve uyarı vardır. Kimlik doğrulanamayan restore başarı sayılmaz; gösterilen sayı yalnız doğrulanan sahipliktir.
- `power` yalnız optional permission; UI kullanıcı jestiyle izin ister. Yerel tercih varsayılan false, ayrı saklanır (yedek/sohbet kopyasında taşınmaz). Dinamik native API çözümleme, tek system isteği; display isteği yok. Son doğrulanmış etkin hedef bitince veya tercih/izin kapanınca release; worker başlangıcında eski istek temizlenir, yeniden arming için açık start/resume gerekir. Native istek "REQUESTED" gösterilir, gerçek OS uyanıklığı ispatlanmış sayılmaz. API reddi ve doğrulanamayan release görünür. İlgisiz tab olayları koruma taramasına dönüşmez. Yeni üretim bağımlılığı, global tabs izni, content script veya gönderim yolu yok.

## Kullanıcı saha ve geri alma notu

- Edge performans ayarlarında (edge://settings/system) kullanıcı ChatGPT'yi uyku istisnasına ekleyebilir ve aynı yerden kaldırabilir; uzantı genel ayarı değiştirmez. autoDiscardable yalnız otomatik bellekten çıkarılmaya ilişkin, freeze/sistem uykusu ayrı. Dondurulan/çıkarılan sekmede mevcut T07 lifecycle güvenli duraklatma uygulanır.
- Güç isteğini mevcut gelişmiş görünümde kapat; son etkin oturumları durdur. İzin/geri yükleme uyarısı devam ederse Edge sekme/enerji ayarlarını kontrol et, destekleniyorsa edge://discards üzerinde ilgili sekmenin Auto Discardable değerini incele; diğer sekmelere dokunma. Gerekirse önce kişisel taslağı koruyup ilgili sekmeyi kapatıp yeniden aç; güç isteği için uzantıyı devre dışı bırak veya tarayıcıyı kapat. Gerçek cihazda release doğrulaması T12.
- Referanslar: https://developer.chrome.com/docs/extensions/reference/api/tabs/ ; https://developer.chrome.com/docs/extensions/reference/api/power/ ; https://developer.chrome.com/docs/extensions/reference/api/storage/ ; https://learn.microsoft.com/en-us/microsoft-edge/extensions-chromium/developer-guide/api-support . Native özellik tespiti gerçek Edge sürümünde doğrulanacak. Zorunlu OS uyku/kapak/politika veya dondurmayı engelleme garantisi yok.

## Açık kabul

Gerçek Edge/Windows native API, 24 saat arka plan, monitör ve gerçek uyku/power/restore davranışı T12-05; bu tur F yapılmadı. T07-06/07 IN_PROGRESS, kesin 28/64 AC ve 6/12 paket değişmedi. Canlı ChatGPT yanıt/gönderim bağlanmadı; T07-03/04 BLOCKED. T11 ertelendi. RELEASE_READY=false.
