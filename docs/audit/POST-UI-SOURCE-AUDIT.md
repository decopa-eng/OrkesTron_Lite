# UI sonrası uçtan uca kaynak denetimi — OLP-AUD-001

Durum: **AUD-01 PAUSED_FOR_UI_FIELD_FIX**. RC.4 toolbar popup düzeltmesi 0f038c6 CI 53248054892 yerel PASS; RC.5 pinned paketleme/teslim ve native Edge readback açık. Yeni başlangıç teslimden sonra sabitlenecek. 02.01.2027 kullanıcı talebi ve devam talimatı. R09 yerel arayüz kabulü ve RC.4 teslimi tamamlandı; gerçek saha bağımsız açık. Sabit başlangıç kaynak/test SHA `33c0e890c7d9b857c71a13b45f247fdd3988eb61`, CI 53246099081, RC.4 artifact 18445480233. Kaynak envanteri sabitlendi; fonksiyon/çağrı/kabul eşlemesi ve satır incelemesi açık. Bu kayıt yeni özellik veya yeni ürün kapsamı onayı değildir; mevcut 73 AC tek ürün kabul sayacı olarak kalır. Mevcut R09/RC.3 kanıtları korunur.

## Amaç ve sınırlar

Bütün kaynakları baştan, satır ve fonksiyon düzeyinde incele; gereksinimlere bağla; somut kök nedenleri düzelt; çalışan davranışları, veri ve güvenlik sözleşmelerini koru. Kullanıcının ayrıca belirtmediği ama ürün kalitesini etkileyen somut kusurları proaktif araştır (kaynak yaşam döngüsü, kaynak sızıntısı, zaman/sayı taşması, yeniden başlatma, eşzamanlılık, IPC, depolama, gizlilik, erişilebilirlik, paket, test boşlukları). Kapsam dışı özellik, stil değişikliği, spekülatif optimizasyon veya gereksiz yeniden yazım yok.

Deneysel/kapalı özellikler **varsayılan kapalı** kalır. Mevcut yetki, güvenli duruş, açık kullanıcı onayı, kapsam/kimlik, kota ve belirsiz sonuç kontrolleri korunur. Bunların yerel sözleşmeleri, kapalı durumda reddedilmeleri, hata ve iptal yolları ve uygun sentetik/offline testleri incelenir; gerçek sağlayıcıya dönük etkinleştirme, kullanım uygunluğu ve canlı saha doğrulaması ayrı bir kapıdır. Kullanıcının gelecekte sunacağını belirttiği yazılı onay henüz alınmış/doğrulanmış değildir. Onay mevcut olsa dahi platform kuralları, teknik uygunluk ve gerekli izinler ayrı doğrulanır; otomatik etkinleştirme veya koruma atlatma yok. Test kapsamı gerçek saha kanıtı veya kusursuzluk garantisi değildir.

## Kullanıcı tarafından bağımsız yönetim

Kullanıcının 02.01.2027 ek hedefi: uygunluğu ve gerçek çalışma kabulü doğrulanan özellikler için gelecekte bir ajana bağımlılık olmadan mevcut kullanıcı kontrolleriyle yönetim. Mevcut kaynakta onaylı gönderim ve otomatik devam ayrı deneysel tercihlerdir; otomatik devir UNAVAILABLE, üretim recovery bağlı değil. Bunlar aynı kabul düzeyinde değildir. Denetim, mevcut tercihin doğru durum/izin/readback/revoke sözleşmesini ve belgelenmiş kullanım sınırlarını doğrular; yeni aktivasyon yolu veya yetki atlatma oluşturmaz, kapalı özellikleri açmaz. Yazılı yetki ve platform uygunluğu ayrı teyit edilmeden gerçek ortamda test/etkinleştirme yapılmaz.

## Otomatik sohbet devri — isteğe bağlı işlev

02.01.2027 kullanıcı netleştirmesi: otomatik sohbet devri zorunlu kullanım veya tek başına zorunlu yayın kapısı değildir; ancak ürün kapsamından çıkarılmamalı, uygunluğu doğrulanıp sunulduğunda doğru çalışmalıdır. Varsayılan kapalı; manuel kullanım otomatik devre bağımlı değildir. Mevcut T07-14/16–20, T08-07, T12-06 ve P0-03–07 kanıt durumları korunur, yeni AC sayacı yoktur. Denetimde mevcut yerel politika, veri bütünlüğü, kapsam, bağlam, sayaç, iptal ve kesinti sözleşmeleri incelenir. Gerçek otomatik devir halen UNAVAILABLE; sağlayıcı mekanizması, gerekli yetki/izin ve saha doğrulaması eksiktir. Bunlar sağlanmadan çalışıyor veya kullanıma hazır olarak beyan edilmez; yetki/güvenlik/kota sınırları değişmez. Uygun ve kabul edilmiş özelliklerin kullanıcı tarafından bağımsız yönetimi hedefi korunur.

## Sıralı iş paketleri

| Dilim | İş | Bitirme kanıtı |
|---|---|---|
| AUD-01 | Tam kaynak envanteri, sabit başlangıç SHA, tüm fonksiyon ve çağrı noktaları, AC/servis/mesaj/fixture eşlemesi | Kaynak ve fonksiyon kapsam defteri; atlanan veya erişilemeyen yol gerekçeli |
| AUD-02 | Core, şema, kayıt, sayaç, durum makineleri, saat, devir, command builder/library, backup; boundary/negative ve invariant incelemesi | Kök neden/fix/AC/test kaydı; yanlış girdide güvenli davranış |
| AUD-03 | Services, background/MV3 yaşam döngüsü, queue/epoch, depolama atomikliği, alarm/uyku/izin, hata-kurtarma, kullanıcı onayı, kapalı özellikler | Offline ve sentetik sözleşme testleri; gerçek yetki ve sağlayıcı kapısı açıkça ayrılmış |
| AUD-04 | ChatGPT adaptörleri, UI/IPC/permission/scope güvenliği, gizlilik ve yan etki sınırları; yanlış kimlik, revoke/stop, stale, çift pencere, belirsiz sonuç | Güvenli yerel hata/iptal regresyonları; mevcut yetki sınırı korunmuş; canlı kısıtlar değişmemiş |
| AUD-05 | Ölçüme dayalı CPU/RAM/flash olmayan tarayıcı kaynakları, bundle, gereksiz I/O/listener/timer, algoritmik karmaşıklık, yinelenen iş mantığı | Aynı koşul referans/aday median/p95 ve kaynak ölçümü; yalnız anlamlı kazanç; ölçülemeyen iddia yok |
| AUD-06 | Entegrasyon: önceki testlerin korunması, gerçek açık/kapalı sözleşmeler, hata matrisi, dağıtım/rollback, güncel kaynak kabulü | Sabit commit, test ve artifact hash, açık/kapalı/NOT_TESTED matrisi, açık kritik/yüksek bulgu yok; F ayrı |

Her dilimde: oku → kusuru ve etkisini kanıtla → en küçük sağlam düzeltmeyi uygula → gerekli hedefli test → bütünleşik regresyon yalnız anlamlı kaynak grubu sonunda. Önceki CI kanıtı yalnız değişmeyen sözleşmede yeniden kullanılır. Uygulanmamış/engelli özellik PASS sayılmaz; üretim kullanımı ancak uygun yetki ve gerçek saha kabulüyle değerlendirilir. Kullanıcıya kısa yüzde, gerçek kapanan AC, kaynak SHA, kanıt, açık engel raporlanır. **Başarı hedefi**: kapsam defterinde tüm mevcut kaynak ve fonksiyonların incelenmiş/kanıtlı durumu, gerekli düzeltmeler, bilinen kritik/yüksek yerel açık sıfır, tüm zorunlu testler başarılı; mutlak hatasızlık iddiası yok.

## Başlangıç envanteri (plan hazırlama anındaki SHA; başlangıçta yeniden sabitle)

Kaynak: `33c0e890c7d9b857c71a13b45f247fdd3988eb61` (AUD-01 sabit başlangıç; mevcut HEAD ile 67 kaynak/test/package/ci blob ve mode eşit). 42 üretim/kök yapılandırma dosyası (40 src, manifest ve package). İkon ikili varlık bütünlük/başvuru denetimine tabidir. Testler, CI ve kabul belgeleri destekleyici kanıt olarak ayrıca incelenecektir. Bu envanter okuma/denetim tamamlandığı anlamına gelmez.

| Dosya | Bayt | Başlangıç durum |
|---|---:|---|
| `manifest.json` | 928 | OPEN |
| `package.json` | 132 | OPEN |
| `src/adapters/chatgpt/capabilities.js` | 206 | OPEN |
| `src/adapters/chatgpt/live-probe.js` | 5020 | OPEN |
| `src/adapters/chatgpt/live-send.js` | 23681 | OPEN |
| `src/adapters/chatgpt/tabs.js` | 3557 | OPEN |
| `src/background.js` | 7004 | OPEN |
| `src/core/continuation-lifecycle.js` | 3583 | OPEN |
| `src/core/delivery-evidence.js` | 3014 | OPEN |
| `src/core/response-monitor.js` | 2721 | OPEN |
| `src/core/rollover-evidence.js` | 1998 | OPEN |
| `src/core/rollover-policy.js` | 4820 | OPEN |
| `src/core/rollover-transfer.js` | 4028 | OPEN |
| `src/core/session-clock.js` | 668 | OPEN |
| `src/core/session-record.js` | 2501 | OPEN |
| `src/core/settings-schema.js` | 7657 | OPEN |
| `src/core/state.js` | 239 | OPEN |
| `src/prompts/builder.js` | 7609 | OPEN |
| `src/prompts/catalog.js` | 11360 | OPEN |
| `src/prompts/library.js` | 1661 | OPEN |
| `src/prompts/validation.js` | 264 | OPEN |
| `src/services/automatic-continuation.js` | 4747 | OPEN |
| `src/services/backup.js` | 1496 | OPEN |
| `src/services/browser-status.js` | 5072 | OPEN |
| `src/services/chat-targets.js` | 18211 | OPEN |
| `src/services/command-library.js` | 5175 | OPEN |
| `src/services/diagnostics.js` | 4149 | OPEN |
| `src/services/feature-gate.js` | 2805 | OPEN |
| `src/services/local-scheduler.js` | 1969 | OPEN |
| `src/services/messaging.js` | 12990 | OPEN |
| `src/services/protection.js` | 10998 | OPEN |
| `src/services/sessions.js` | 32980 | OPEN |
| `src/services/settings-store.js` | 7581 | OPEN |
| `src/services/storage.js` | 132 | OPEN |
| `src/services/worker-boundary.js` | 4591 | OPEN |
| `src/ui/icon48.png` | 9332 | OPEN |
| `src/ui/locale.js` | 22960 | OPEN |
| `src/ui/model.js` | 3839 | OPEN |
| `src/ui/popup.css` | 11725 | OPEN |
| `src/ui/popup.html` | 16867 | OPEN |
| `src/ui/popup.js` | 57241 | OPEN |
| `src/ui/presentation.js` | 703 | OPEN |

RELEASE_READY=false.
