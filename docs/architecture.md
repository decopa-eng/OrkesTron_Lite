# T02 — Modüler altyapı sözleşmesi

- core/state.js: doğrulanmış altyapı durumu; UI/platform bağımsız. T03/T06 gerçek ayar/oturum şemaları.
- adapters/chatgpt/capabilities.js: salt yetenek bilgisi; PLANNED/BLOCKED, sağlayıcı bağlantısı veya gönderim yok. T07 ayrı kabul.
- prompts/validation.js: saf komut boşluk kontrolü; orijinal metni değiştirmez. T04/T05 tam sınır/Unicode/kütüphane kabulü.
- services/storage.js: storage.local okuma kapsülü, ol.bootstrap.v1; bu aşamada yazım yok. Girdi platform storage alanı, çıktı ham kayıt veya hata.
- services/messaging.js: ui.status v1, tam iki alan, yalnız uzantının kendi izinli popup sayfası; yabancı sender, tab içi sender, bilinmeyen mesaj/sürüm reddedilir. Başarı {ok:true,data:{state,capabilities}}, hata {ok:false,error}; INVALID_REQUEST, UNAUTHORIZED, STATE_UNAVAILABLE. Sağlayıcı olayları kabul edilmez; gelecekte ayrı tip ve yetki sözleşmesi gerekir.
- background.js: platform giriş noktası ve bağımlılık bileşimi. Durum her istekte depodan okunur; worker yeniden yaratılırsa aynı doğrulanmış sonuç. Gerçek worker yaşam döngüsü saha/entegrasyon testinde ayrıca doğrulanır.
- ui/popup: sunum, salt durum isteği. UI depoya erişmez; metin textContent ile gösterilir. T08/T09 gerçek kontrol arayüzü.
- Bağımlılık yönü: background -> services/adapters; messaging -> core; popup -> platform mesajı; prompt doğrulaması saf. Sentetik storage/provider fixture enjekte edilebilir. Üretim bağımlılığı sıfır.
- Yalnız storage izni; hiçbir host izni, content script, ağ isteği veya otomatik gönderim yetkisi yok. Sonraki gerekli izinler ilgili görevde gerekçelendirilir.

Sözleşme sürümü 1. Nihai oturum, yedek, prompt ve sağlayıcı olay şemaları ilgili paketlerde tamamlanır.

## T03 — Yerel ayar ve yedek sözleşmesi

- `ol.bootstrap.v1` T02 salt durum anahtarı korunur; yeni `ol.settings` tek sürümlü kayıt, `ol.settings.migration-backup` doğrulanmış önceki şema. V1 ayar şeması (compact alanı yok) desteklenen geçiş fixture'ıdır; 5.3.0 verilerinin doğrudan göçü iddia edilmez. V2 kayıt eski kodla otomatik düşürülmez. Bilinmeyen/bozuk kayıt varsayılanlarla ezilmez; kullanıcı müdahalesi gerekir.
- Tek yazıcı background settings-store; seri işlem kuyruğu ve her işlemde okunan revizyon. Depo erişim hataları bildirilir; başarısız yazımda sahte başarı yok. Migration yedeği önce doğrulanır; başarısız geçişte önceki veri korunur veya yedekten döndürülür. Okuma da başarısızsa veri belirsizliği bildirilir, doğrulanmış yedek korunur.
- settings-schema: sıkı alan doğrulama, sohbet UUID'si (yalnız ilerideki güvenilir adaptör girdisi, tab ID değil), 20 tur varsayılanı, 50 üstü güvenli tamsayılar, yerel tercih/komut/sohbet/checkpoint. 512 KiB toplam kayıt ve yedek, 500 sohbet, 100 kişisel komut, 4000 UTF-16 kod birimi komut, 20 son kullanılan kayıt: düşük kaynak için başlangıç sınırları; sessiz kesme yok. Bunlar tur üst sınırı değildir. T04 kullanıcı arayüzünde açıklanacak. Komut/sohbet tercihleri aktif oturum görüntüsünü değiştirmez; T06 bu görüntünün ve gerçek kanıt sayacının sahibidir.
- Checkpoint yalnız güvenilir core API; kullanıcı arayüzünden yazılamaz. Kayıt yetki veya otomatik gönderim içermez, dönüşte USER_RESUME_REQUIRED/COMPLETE/INTERVENTION_REQUIRED/NONE. Kimlik uyuşmazlığı veya sayacın hedefi aşması müdahale gerektirir. Gerçek sayaç kanıtı T06/T07 sorumluluğu; fixture dışında henüz üretilmez.
- Yedek sürümü 1 yalnız ayar/komut/favori; checkpoint ve izin taşınmaz. Önizleme değişecek veri sayılarını ve çakışmayı gösterir; politika ayarları değiştir, mevcut checkpoint'i koru. Tek kullanımlık token ve açık onay; yazım, yeni önizleme veya worker yeniden başlatma önceki onayı geçersiz kılar. Kullanıcı arayüzü T08.
- Yetkili popup mesajlarına `ui.settings.read/save` (global tercihler), `ui.backup.export/preview/apply` eklendi; diğer mesajlar ve yabancı gönderen reddedilir. Henüz sohbet ayarı kimliği UI'dan kabul edilmez. T03 işlevleri servis/mesaj fixture düzeyinde; T08 gerçek form otomatik kayıt, T06 aktif oturum güvenliği, T12 saha doğrulaması. Harici ağ/izin eklenmedi.

- Yazım doğrulaması alan sırasından bağımsızdır. Yazım hatası sonrası aynı yeni kayıt doğrulanırsa işlem tamamlanmış sayılır; önceki kayıt duruyorsa hata döndürülür; okunabilen bozuk kayıt önceki geçerli kayıtla geri alınır. Farklı geçerli veya gelecekteki şema üzerine yazılmaz (WRITE_CONFLICT). Okuma da başarısızsa başarı iddiası yoktur.

## T04 — Profesyonel komut kütüphanesi

- `prompts/catalog.js` 10 sabit OP-01–10 TR/EN şablonu ve açıkça seçilen ortak kapanış metni; katalog her okumada yeni nesneler döndürür. Hazır metin düzenlemek için kişisel kopya oluşturulur; fabrika metni değişmez. T08 arayüzünde hazır metne geri dönme, tekrar seçme veya kopya düzenlemesini iptal etme olarak sunulur.
- `prompts/validation.js` tek 4000 UTF-16 birimi sınırı; metin boşluk/satır sonu/Unicode dahil korunur. `prompts/library.js` saf listeleme, çözümleme, doğrulama ve önizleme.
- `services/command-library.js` kişisel CRUD, favori, son kullanılan, varsayılan, güvenilir kimlikle sohbet seçimi; tek yazıcı `settings-store.updateCommandState` üzerinden revizyonlu işlem. UI callback veya sohbet kimliği doğrulaması gönderemez. Silinen seçili kimlik sessizce değiştirilmez; MISSING_COMMAND, OP-01 önerisi ve açık seçim; mevcut checkpoint değişmez. Kullanılmayan favori/recent silinir.
- Bir önceki geçerli düzenlemeye geri alma: tek işlem, mevcut worker içinde, revizyon uyuşursa; sonraki kayıt, yeniden başlatma veya çakışma halinde eski veri yeni verinin üzerine yazılmaz. Görünür sürüm geçmişi yok.
- UI `ui.commands.list/preview/create/edit/undo/remove/favorite/default/prepare` mesajları; sadece yetkili uzantı sayfası. Hazırlama tam önizleme metni ve revizyonu doğrular; yalnız yerel komut döndürür ve son kullanılanı günceller. Gönderim/clipboard/oturum sayacı veya otomatik izin yok. Gerçek kullanıcı arayüzü T08, aktif oturumun değişmez metin görüntüsü T06.
- Hazır komut metinleri orijinal Türkçe/İngilizce sentez; görev kalitesi garanti edilmez. Üretim bağımlılığı/izin eklenmedi.

## T05 — Dinamik komut oluşturucu

- `prompts/builder.js` saf deterministik işlev: 7 görev türü, 3 derinlik, 6 seçilebilir ilke, 3 rapor biçimi, TR/EN ve ek talimat. Sabit sıra ve aynı tam paragrafı bir kez kullanma; boş/uyumsuz/uzun veri reddi, sessiz kırpma yok. T04 ile ortak 4000 UTF-16 sınırı. Ek talimat, satır sonları dahil aynen korunur.
- Denetim/araştırma salt okunur varsayılanında değişiklik, yayın, test çalıştırma veya mevcut işlevleri değiştirmeyi ima eden 4 ilke atlanır; her atlanan ilke için uyarı, ek talimat varsa ayrı inceleme uyarısı. Serbest metin anlamını kesin doğrulayan güvenlik sistemi değildir; gerçek yetki kontrolü komut metninden bağımsızdır. Görev kapsamı ve durma koşulu zorunlu, diğer ilkeler isteğe bağlı.
- `ui.builder.defaults/preview/prepare/save` yetkili mesajları. Hazırlama ve kişisel komut olarak kaydetme açık onay ve tam önizleme eşleşmesi gerektirir; oluşturucu hiçbir varsayılan/sohbet/oturum seçimini değiştirmez. Hazırlama salt yerel metin döndürür; kayıt T04 tek yazıcı üzerinden yapılır. Gerçek UI T08; aktif komut görüntüsü T06. Ek izin, ağ veya sağlayıcı otomasyonu yok.

## T06 — Yerel oturum çekirdeği

- core/session-record ve session-clock: doğrulanmış sohbet kimliği, immutable komut/ayar görüntüsü, READY/WAITING/AWAITING_EVIDENCE/PAUSED/STOPPED/COMPLETE/INTERVENTION_REQUIRED; monotonik + duvar saati sapma kontrolü. Zaman dolması yalnız yerel hazır durumu verir; gönderim, arka plan otomatik çalıştırma veya DOM okuma yok.
- Mevcut checkpoint kaydına isteğe bağlı session alanı eklendi; eski v2 checkpoint okunabilir, metinsiz eski kayıt otomatik sürdürülmez. Geriye uyum tek yönlü; T06 öncesi kodla yeni kayıt açılmaz. Yedek checkpoint içermez. Tek yazıcı aynı settings-store kuyruğu; count ve durum tek işlemde saklanır.
- services/sessions: güvenilir adaptör/fixture kimliği ile yerel manuel oturum; başlangıç açık onay, geçerli revizyon ve tam komut önizlemesi gerektirir. Confirm/auto BLOCKED. Prepare yalnız yerel metin, sayaç artırmaz. İkinci aktif oturum, geçersiz durum ve eski olay reddedilir. Durdurma tamamlanmış sayacı geri almaz; belirsiz in-flight işlem müdahale gerektirir. Yeniden açılışta aktif oturum duraklatılır, belirsiz işlem yeniden başlatılmaz.
- Sentetik reservation/completion yalnız test fixture seçeneğiyle etkin; üretimde kapalı ve hiçbir runtime mesajı bunları çağırmaz. Gerçek sağlayıcı kanıtı veya gönderim mekanizması yok. Kanıt kimliği tek rezervasyon ve oturumla eşleşir. T07 resmi destekli yol olmadan canlı kabul kapanmaz.
- UI için yalnız yetkili ui.sessions.list/emergencyStop mesajları; hedef kimliği ve sağlayıcı kanıtı UI'dan alınmaz. Diğer kullanıcı kontrolleri güvenilir T07 hedef sözleşmesi ve T08 ile bağlanır. Hata halinde güvenli duruş; gerçek Edge T12.

- Başarısız durdurma/duraklatma güvenlik kilidi oluşturur; başka bir sohbetin başlatılması veya sürdürülmesi bu kilidi kaldıramaz. Başarılı global durdurma ardından açık yeni başlangıç gerekir. Belirsiz oturum yalnız açık kullanıcı incelemesi/onayı ile terk edilebilir; önceki doğrulanmış sayı korunur, eski kanıt kabul edilmez. UI bağlantısı T08.

## T07 — ChatGPT tarayıcı metadata adaptörü

- Chrome Tabs API'nin [dar host izni](https://developer.chrome.com/docs/extensions/reference/api/tabs) kullanılır: yalnız HTTPS chatgpt.com ve eski chat.openai.com; global tabs, scripting, content script, ağ çağrısı, sayfa DOM erişimi veya sohbet metni toplama yok. Browser metadata URL/başlık yalnız bellekte; URL UI'a gönderilmez, başlık depolanmaz. Gizli sekmeler dışarıda. Normal /c/UUID ve proje /g/g-p-.../c/UUID biçimi tanınır; diğer biçimler pasif UNKNOWN_STATE. Bu biçimler resmi sağlayıcı API sözleşmesi değildir, gerçek Edge T12 kabulü gerekir.
- Kimlik tab numarası veya başlık değil, doğrulanmış metadata kökeni ve sohbet UUID'si; aynı sohbetin farklı tab görünümü tek core kayda bağlıdır. UI seçimi tabId + chatKey olarak yeniden doğrulanır. Açık kullanıcı odağı tabs.update + windows.update; içerik göndermez. Sekme kapanışı/kimlik değişimi/izin kaybında kalan eşdeğer görünüm kontrol edilir, aktif yerel oturum gerekirse durur.
- `ui.targets.*` yerel liste/önizleme/başlat/hazırla/değiştir/odakla/ayar kaydı/sıfırlama/kopyalama/seçili durdurma. Hazırlama tam metin, açık kullanıcı işlemi, NOT_SENT ve sıfır artış; clipboard kullanıcı arayüzünde açık kullanıcı hareketiyle T08'de. Onaylı ve otomatik mod BLOCKED, sağlayıcı yanıt/limit durumu UNKNOWN; doğrulanmamış olay üretilmez.
- Tarayıcı olayları yalnız metadata uzlaştırması, sürekli polling yok. İşlem öncesi hedef yeniden çözülür; sağlayıcı kimliği/kanıtı UI tarafından verilemez. Yerel stop/pause/dismiss yalnız mevcut kaydı etkiler. Farklı sekmeye gezinme aralığındaki yarış yalnız yerel hazırlama/odak etkisine sahip, hiçbir gönderim yapılmaz. Gerçek saha bekleyen T07-01/02; hata sözleşmesi yerel fixture T07-05.

- Doğrudan hedef çözümleme de sekmeyi olay takibine kaydeder; liste açılmadan yapılan seçimde kapanış/pending navigation güvenli duruşa dönüşür. Başlatma sonrası hedef yeniden kontrol edilir. Bilinmeyen metadata, kapanış ve farklı tanınmış kimlik ayrı nedenlerdir.

## T08 — Ana kontrol merkezi

- popup.html/js/css ve saf model.js: tek yerel uzantı sayfası; sohbet kimliğiyle grupla, filtreye bağlı seçimi temizle, kayıtlı ayar, yerel oturum görünümü, açık komut panosu, kişisel kütüphane, isteğe bağlı oluşturucu ve JSON yedek. ChatGPT sayfasına hiçbir öğe eklenmez.
- Batch başlatma açık tam metin/ayar önizlemesi ve her hedef için güncel doğrulama gerektirir; sonuç sohbet bazında. Global durdurma hedef hizmeti kuyruğuyla sıralanır ve bekleyen batch başlatmaları iptal eder. Kopya/gönderim ayrı; üretimde sayaç artışı yok. T09 yerel yan panel, dil/tema ve bildirimler; T12 gerçek Edge saha.

- T08 yazım revizyonu kontrolü; eski görünüm geçerli yeni ayarı ezmez. Pano metni DOM textarea normalizasyonundan bağımsız özgün metindir. Sekme izni reddedilse de yerel kütüphane/oluşturucu erişilebilir. Tarayıcı DOM testi yerel HTTP fixture, gerçek UI modülleri ve gerçek yerel servisler, sentetik Chrome/clipboard; Edge saha kabulü değildir.

- Toplu kopya, gösterilen kaynak ayarı değişmişse o hedefte reddedilir; önceki başarılı hedef sonuçları korunur. Kişisel komut editörü yüklenen taslak revizyonunu tutar; liste yenileme eski taslağı yetkilendirmez. Beklenmeyen durdurma depolama hatası güvenlik kilidi oluşturur, fakat geçersiz/eski kullanıcı kontrolü diğer oturumları kilitlemez.

- Açık kontrol merkezi, ilgili tarayıcı metadata/izin ve yerel kayıt olaylarını birleştirerek yenilenir; sürekli sorgulama yok. Girdi düzenlenirken yenileme ertelenir ve odak çıkışında uygulanır. Toplu kopya kaynağı ve kopyalanacak alanlar görünür.

## T09 — Tarayıcı sunumu

- Microsoft Edge Side Panel API: manifest sidePanel/side_panel, mevcut popup ile aynı yerel sayfa; kullanıcı tıklamasıyla yerel panel veya ayrı uzantı sekmesi. Sayfa DOM'una müdahale yok. Yetkili extension tab için sender.url/origin kontrolü korunur. https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/sidebar
- browser-status: olay güdümlü yerel rozet (müdahale > aktif > duraklatılmış), Türkçe/İngilizce title, native notifications; yalnız terminal/intervention ve yerel hata olayları. Ayrı küçük dedup kaydı, yalnız mevcut session kimlikleri ve son hata kodu; bildirimden önce kayıt, yeniden başlatmada tekrar yok; görsel kapalıysa ses de yok, açıksa sound tercihi silent parametresine çevrilir. Gerçek OS bildirimi/ses T12; desteklenmeyen sağlayıcı olayları uydurulmaz. https://developer.chrome.com/docs/extensions/reference/api/notifications
- Görünüm tercihleri tek yazıcıda atomik alan birleştirme, kullanıcı komut metni/sohbet başlığı çevrilmez; sabit TR/EN sözlük, tema ve yazı ölçeği CSS. Gerçek Edge DPI T12. Yeni izinler yalnız sidePanel/notifications.

- Dil değişimi mevcut oluşturucu taslağını korur; kullanıcı başlığı/kişisel komutu çevirmez. Görünüm kaydı yalnız değişen alanı günceller. Bağımsız extension sekmesinin yetkisi tam URL/extension kökenine bağlıdır. Hata bildirimi dedup durumu worker yeniden açıldığında korunur; başarılı değişiklik sonrası hata rozeti temizlenebilir.

## T10 — Yerel kalite düzeltmeleri

- Stabil oturum listesi tek depolama snapshot'ından oluşturulur; yalnız WAITING geçişi ayrıca doğrulanır. 100 kayıt/30 liste fixture ile okuma sayısı ve yerel Node CPU/bellek ölçülür; Edge ek RAM/CPU ölçümü değildir.
- Acil durdurma sıradaki hazırlama/sürdürme işlemlerini epoch ile iptal eder. Geçersiz kaydedilmemiş tur/gecikme, başlatma ve toplu ayar kopyalamayı engeller. Native extension CSP dış bağlantı/nesne/frame/form kullanımını kapatır; sender origin ve frame kontrolü, browser tab URL eşleşmesi. Gerçek saha kabulü açık.

- Var olan gelişmiş sohbet ayarlarında, doğrulanmış kayıtlı kaynak ayarını varsayılan yapma kontrolü; ayrı ayar ekranı yok. Mevcut sohbetler/aktif oturumlar korunur. Yedi UX işleminin yerel DOM senaryoları; native select açma ve seçme, details açma gibi programatik fixture karşılıkları açıkça sayılır. ZIP boyutu referansı in-memory manifest+src, test amaçlı; yayın paketi T11.

## T07 — 5.3.0 referansı ve sekme yaşam döngüsü

- Kullanıcı 5.3.0 davranışını referans olarak seçti. Kaynak referansı decopa-eng/Orkestron 3367046f44fe533a1baa692f66c4a0f67d1e980b; özgün Lite kodu, özel kaynak kopyası yok. Referans setInterval/Date.now deadline ve hydrate sırasında aynı sohbetin eski deadline ile dönüşü, uzun askıda kalma için risk oluşturur; gerçek kullanıcı hatasının kök nedeni canlı ölçülmedi.
- Native Tabs frozen/discarded ayrımı: URL ipucu yalnız uzlaştırma için, eylem yetkisi değil. Aktif güvenilir görünüm kalmadığında yerel READY/WAITING oturumu PAUSED/TAB_SUSPENDED, belirsiz in-flight INTERVENTION_REQUIRED. Uyanış otomatik rearm yapmaz. Loading/pending navigation hedef olamaz. Diğer sağlıklı aynı sohbet görünümü korunur. Browser ayarlarını veya enerji tasarrufunu değiştirme yok.
- core/continuation-lifecycle.js bağımsız saf 5.3.0 benzeri gözlem/sabitlik/geri sayım/rezervasyon sözleşmesi: 5 sn gözlem boşluğu ilk kez oluştuğunda veya hazır grant eskiyse deadline iptal edilir. 75 sn'ye kadar yavaş örnekleme, yeni ardışık aynı tur/uygun kontrol gözlemleriyle 1.5 sn sabitlik ve tam gecikme sağlayabilir; daha uzun boşluk/saat sapması taze gözlem gerektirir. Rezervasyon yeni anlık gözlem gerektirir; yanıt başlama süresi 60 sn, belirsiz in-flight tekrar denenmez. Bu eşikler ilk fixture tercihidir, gerçek Edge gözlemiyle değerlendirilecektir. Yalnız fixture, canlı DOM adaptörü veya gönderim bağlantısı henüz yok. Gerçek Edge uzun arka plan ve canlı tamamlanma T07/T12 açık.

## T07-06/07 — Smart Tab / Power Protection

- Yalnız açık start/resume ile seçilen, taze doğrulanmış sohbet sekmesine autoDiscardable=false. Native sekme kimliği tarayıcı oturumuyla sınırlı; storage.session epoch ve storage.local sahiplik niyeti, doğrulanmış eski değer true. Önceden false değer sahiplenilmez. Worker yeniden yaratıldığında eski sahiplik temizlenir, yeni browser epoch eski tab ID'ye yazmaz; kimlik/izin veya restore belirsizse uyarı. Native tabs API atomik karşılaştır-yaz sağlamaz; güncel okuma ve readback kullanılır, gerçek yarış/Edge saha açık. Kullanıcı true yaparsa yeniden edinilmez; yeni açık başlangıç gerekir. Genel Edge ayarı değişmez, freeze engelleme garantisi yok.
- power optional permission, varsayılan kapalı ayrı yerel tercih (yedek ve sohbet ayarına dahil değil). Yalnız aktif, doğrulanmış seçili hedef varken tek system isteği, display yok; son hedef/izin/tercih kapanınca release. Worker başlangıcında eski istek bırakılır; açık resume gereklidir. Native isteğin kabulü OS uyanıklığının ispatı değil. Uyku istisnasını kullanıcı Edge performans ayarlarından ekler/kaldırır; güç isteğini kapatmak için gelişmiş görünüm tercihi veya eklentiyi devre dışı bırakma. Tarayıcı/OS zorunlu uyku, freeze, güç politikası garantilenmez. Yeni permission yalnız isteğe bağlı power.

- Koruma rozet sayısı yalnız güncel doğrulanmış sahiplik; izin kaybında bekleyen restore korumalı sayılmaz. Güç API'si opt-in izin sonrası her kullanımda yeniden çözülür. Başarısız okuma/yazmada power release ve doğrulanabilen tab restore denenir. İlgisiz tab olayları koruma taraması başlatmaz. Yerel DOM fixture gerçek servisleri ve sentetik native tab/power çağrılarını birleştirir.

## T07-08/09/10 — Yerel sıkı işlem sözleşmesi

- response-monitor yalnız tam şemalı metadata (belge/olay sırası, saat, hazır/generating, taslak boşluğu, bağlantı, limit, soyut tur etiketi); metin/DOM/ağ yok. Mevcut lifecycle tek zamanlama kaynağı. Belge değişimi/limit müdahale, eski olay ve taze olmayan rezervasyon reddi.
- delivery-evidence: durably reserved T06 pending ID, ayrı delivery/start/kararlı completion, aynı hedef/session/operation/delivery/document/response bağı; yalnız tam zincirde mevcut sayaç artışı. Bellekte kanıt, worker restart pending -> müdahale; kayıp/uncertain sonuç tekrar denenmez. Onaylı mod açık taze önizleme onayı, auto yalnız sentetik explicit start. Sıkı fixture yöntemi mevcut sentetik manual sayaç yolundan ayrı mode kontrolü ile korunur. Üretimde iki fixture bayrağı false; runtime mesaj, content script, izinli gerçek provider portu yok. Bu modül canlı entegrasyon değildir.

- Rezervasyonda taze olumsuz gözlem eski onayı/ready kararını iptal eder; belge değişiminde müdahale. Sıralı kanıt zincirinde farklı tamamlanma kimliği belirsiz sonuçtur. Fixture checkContinuation çağrısı kayıp teslim/başlangıç kanıtı için mevcut 60 sn ve gözlem boşluğu 75 sn sınırlarını kullanır; kendi kendine zamanlayıcı değildir, T07-11/12 olay bağlama açık. 72 saat sentetik boşluk ve iki tur tamamlanma regresyonu eklendi.

## T07-11/12/13 — Yerel scheduler ve tanılama

- Tek native alarms izni, yalnız mevcut T06 wait veya fixture proof deadline varsa alarm; alarm taze yerel durum kontrolüdür, işlem yetkisi değildir. Boşta alarm yok, yeniden başlatmada eski pending belirsiz, yeni arming yok. Toplu başlangıç her sohbet sonrası ortak sırayı bırakır; başlık olayları oturum uzlaştırmaz (UI ayrı günceller).
- Yerel tanılama ayrı küçük kayıt, sabit teknik kod ve zaman, varsayılan ayrıntı kapalı; hata kaydı ve opt-in ayrıntı, 100/64KiB/24 saat sınırı, açık export/clear mevcut ekran details. İçerik/kimlik/URL yok; kayıt hatası ana işlemi engellemez. Ölçüm 1/2/10 etkin yerel hedef ve 100 checkpoint; gerçek Edge ve canlı bağlantı yok.

- Seçili durdurma devam eden batch içindeki henüz başlatılmamış seçili hedefleri iptal eder; diğer hedef devam edebilir. Browser offline bildirimi yerel aktif oturumları güvenli müdahaleye taşır, yeniden bağlanma otomatik arming değildir. Provider bağlantısı hakkında kanıt sayılmaz; gerçek Edge event desteği saha bekliyor. Tanılama storage durum geçişine bağlı, yalnız anonim kod/tarih; aynı kod 60 sn dedup; yaş sınırı erişimde kalıcı temizlenir (boşta sırf log temizlemek için timer yok). Watchdog deadline testi mevcut gerçek oturum çekirdeğiyle.

## R07 T07-14/15 — Ana oturum ve politika temeli

- V3 settings: strict nested rollover tercihi, varsayılan kapalı; eski v1/v2 alanları strict doğrulanıp varsayılan eklenir. v1 migration-backup korunur, v2 ayrı migration-backup.v2; tek store ve readback. Backup format v2 yalnız tercihler, v1 okuyucu legacy upgrade; çalışma/segment yetkisi taşınmaz. Eski checkpoint session ID ana kimlik, count tek toplam, segment {index,startCount,activeMs}; v2 ilk segment, özgün pending/text/settings/count korunur, restart mevcut safety. Aynı master ID iki checkpoint'te reddedilir. Eski sürüm v3 okuyamaz, rollback yalnız doğrulanmış eski yedek ve sonradan ilerleme kaybı açıklamasıyla.
- Pure rollover-policy OR/öncelik/hesap ve kesinti hariç aktif süre örnekleme; gerçek süre kaynak bağlantısı ve transfer controller henüz yok. Fixture turn eşiği durable count ile engellenir; üretimde rollover etkin start/resume açıkça ROLLOVER_UNAVAILABLE. Nested settings canonical karşılaştırma batch preview. Yeni izin veya provider erişimi yok.

- R07 inceleme: BigInt ile taşmasız tam sayı devir tahmini; düz nesne/örnek boşluğu doğrulaması; eski checkpoint API aktif master kaydını ezemez. Yedekten gelmiş etkin fakat bağlanmamış devir tercihi mevcut UI'da açıkça kullanılamıyor, kullanıcı sadece sonraki başlangıç tercihini kapatabilir. Aktif snapshot değişmez. Toplu ayar kopyalama açıklaması devir tercihini de içerir.

## R07 — Yerel devir işlemi

Tek store, v3 checkpoint optional transfer kaydı: history (en fazla 500 önceki chatKey; güvenli kapasite sınırı, toplam tur sınırı değil), pending {id,scope,excluded,count,index}. READY ve explicit güvenli kullanıcı teyidinde rezervasyon PAUSED; WAITING bitmeden rezervasyon yok. Yeni sohbeti kullanıcı açar, bağlamı kullanıcı aktarır; manuel teyit yalnız beyan, içerik okuma veya sağlayıcı doğrulaması değildir. Strict native URL route kapsamı (normal veya açık project path kimliği), başlık kullanılmaz; gerçek proje üyeliğinin sağlayıcı kanıtı değildir, kullanıcı aynı kapsamı doğrulamalı. Rezervasyon anında görülen sohbetler, geçmiş kaynak, mevcut checkpoint aday olamaz. Tek yerel commit source checkpoint siler ve adayda aynı master ID/count/settings/text, segment+1/startCount=count, PAUSED; gerçek eski sohbet silinmez. Stop rezervasyonu iptal, worker restart pending -> ROLLOVER_UNCERTAIN, taze açık aday teyidi ile kurtarma, otomatik retry yok. Mevcut geliştirme v3 optional alanı önceki kaynakta desteklenmez; RC öncesi. Manuel servis capability varsayılan false, runtime/UI henüz bağlı değil; fixture dışında otomatik gönderim/devir yok.

- İnceleme: aktarım kapsamı kalıcı kayıtta tutulur; resume/prepare ve etkin hedef uzlaştırması aynı native route kapsamını yeniden kontrol eder. Seçili stop, işlem sürerken kaynak veya aday için gelirse devir kuyruğunu iptal eder; yerel commit tamamlanmışsa yeni hedef durdurulur. Başka ana oturumlar etkilenmez. İzin kaybı mevcut ortak epoch'u geçersiz kılar. Bu yalnız yerel güvenli duruş ve metadata kontrolüdür.

- R07 production manuel devir: explicit capability (manual + confirm), mevcut gelişmiş ayar ve yerel rezervasyon/aktarım UI mesajları. Yeni hedef adayları mevcut native metadata ve checkpoint'ten türetilir; kapalı kaynak için bağımsız pending bölüm, fresh revision ve üç kullanıcı teyidi, refresh/target değişiminde teyit sıfırlanır. Otomatik tetikler ve auto yöntem bağlı değildir; kota/bilinmeyen seçiminde yerel stop. Yeni hedefte açık resume; provider içeriği/gönderim yok.

- UI iptal master/devir ID'ye bağlı; stale iptal yeni oturumu durdurmaz. Native izin/listeme kaybında yalnız local pending kayıt iptal edilebilir, aday yok, aktarım yok. Kota/bilinmeyen limit beyanı açık yerel durdurma (yeni sohbet yok), güvenli teyit gerektiren devirden ayrı. Devre dışı tetik alanı son geçerli değeri korur, geçersiz gizli girdi kullanıcıyı kilitlemez.

- Yeni native başlangıçta etkin devir snapshot için route scope kalıcı bağlanır; ilk devirden önceki kapsam değişimi de reddedilir. Bekleyen transferin master/operation kimliği seri sıraya girerken kaydedilir; exact cancel kuyruğa girer girmez doğru işlemi iptal eder. Kullanıcı beyanı ve native URL metadata sınırlaması devam eder.

- Strict fixture gözlemleri optional limitKind (none/length/quota/unknown) ile ayrılır; eski bool true geriye uyumlu quota. Uzunluk güvenli müdahale, açık kullanıcı length devir rezervasyonu mümkün; quota/unknown yeni işlem vermez. Etkin süre yalnız doğrulanmış consecutive same-document fixture örnekleri; 5 sn gap ve pause/uyku dışı; süre eşiği yeni rezervasyonu engeller; ayrı canlı sayaç veya timer yok. WAITING liste/scheduler tek snapshot, süresi dolanlar tek revizyon; gerçek Edge performans ayrı.

- Son inceleme: explicit limitKind null/undefined reddedilir; 5 sn üstü completion gözlem boşluğunda sabitlik yeniden başlar (75 sn watchdog üst sınırı değişmez). Başarısız kesin devir iptalinde ortak storage stop latch; eski/yanlış kimlik hatası ilgisiz hedefi kilitlemez. Kayıt başarıyla iptal edilse dahi global stop doğrulanmadan ortak storage latch açılmaz.

## T10 R07 — Kesinti ve native sahiplik denetimi

- Ağ kesintisi, host izin kaybı ve başarısız metadata discovery bekleyen devirleri ROLLOVER_UNCERTAIN yapar; açık olay eski onay revizyonunu geçersiz kılar. Offline yerel bağlantı ipucunda yeni start/resume/prepare/transfer engellenir, aday gösterilmez; online sadece ipucunu temizler, yeniden arm yok. Power izninin kaldırılması ayrı; host devir yetkisini etkilemez. Exact cancel yerel kalır. Checkpoint sözlük anahtarı ve kayıt chatKey ayrışırsa mevcut recovery müdahale durumunu verir, ilgisiz sağlam kayıtlar okunabilir; pending transfer recovery de artık müdahale gerektirir. Tam uyuşmayan kayıt hiçbir işlem yetkisi vermez.
- Koruma ledger yazım ACK kaybı ve alan sırası readback ile değerlendirilir. Native system request sonucu belirsizse release sorumluluğu korunur; release doğrulanmadan OFF/UNAVAILABLE gösterilmez. R07 etkin scope eşleşmiyorsa binding bırakılır, sahip olunan native özellik güvenli kimlik kontrolü ile restore edilir. Gerçek Edge/OS API davranışı saha açık.

- T07/T09: mevcut devir kuyruğunun iptal kimliği start/prepare/resume işlemlerine de uygulanır; seçili stop ve exact stop/pause, global epoch ve offline ile geç eski hazırlama yanıtı reddedilir. Başlamış yazım geri alınmaz; sıradaki durdurma/kesinti işlemi kaydı güvenli duruma taşır. Kesinti veya suspend/disrupt yazım hatası mevcut ortak storage latch'i etkinleştirir. Offline görüntüsü ve halted kontrolü; bildirim dedup ledger readback doğrulanmadan native notification yok, kayıp ACK readback ile çözülür. Yeni izin/bağımlılık yok.

- Exact pause yalnız prepare/resume kuyruğunu iptal eder; eski PAUSED görünümünden gelen pause, yürüyen devir commit'ini stop'a dönüştürmez. Stop hâlâ tüm ilgili işlemleri iptal eder. Kimlik/revizyon/yazım/kapasite hatalarına açık TR/EN çözüm metni eklendi.

- T07-12/13 yerel watchdog: native metadata discovery transient CONNECTION_LOST/UNKNOWN_STATE için yalnız etkin ve halted olmayan oturum varsa 250 ve 750 ms en çok iki salt okunur yeniden gözlem. İzin reddi, offline, stop epoch ve pasif durum retry yok; hata eşiğinde güvenli müdahale. Pending handoff eski onayı ilk hatada geçersizleşir, başarı yeni gönderim/sohbet yetkisi vermez. Sekme metadata olayları bir queued scan ve en çok 500 ID ile birleştirilir; çalışan scan sırasında gelen olay bir sonraki scan, başlık-only olay yok. Devir hata tanılaması anonim allowlist. Gerçek sağlayıcı/OS bellek baskısı ve saha ayrı.

## Tarayıcı canlı kontrol ön geliştirmesi

Kullanıcı açık düğmeyle optional scripting izni ister. Tek top-frame ISOLATED executeScript, exact native tab/chat/scope önce/sonra, içeride exact origin/path ve görünür dar composer/send/stop kontrolü; yalnız enum döner. Anlık ipucu, teslim/yanıt tamamlanma veya işlem yetkisi değil. Mesaj/taslak değeri, model çıktı/metin, DOM değişikliği, submit, kalıcı log, listener, timer veya otomatik gözlem yok. Permission/route/çelişki belirsizse hata veya UNKNOWN. Belge bekleniyor; gerçek Edge ve otomasyon uygunluğu ayrı. Mevcut manuel/fixture sayaç korunur.

- T07-08 belge bağlı kontrol karşılaştırması: ilk top-frame injection native documentId döndürür, ikinci aynı documentIds ile 1500 ms planlı aralıkta yapılır. Exact native origin ve scope önce/ara/son, navigation/close/replace/host-scripting revoke/offline in-flight invalidation. 5 sn üstü gözlem boşluğu veya 2 sn üstü saat sapması UNKNOWN; iki eşleşen örnek sürekli kararlılık kanıtı değildir. Yalnız açık kullanıcı isteği, en fazla 10 eşzamanlı farklı tab, aynı tab duplicate yok, UNKNOWN ilk örnekte ikinci okuma yok. Belge ID sadece in-flight, UI/log/store yok. Core lifecycle sabitleri ortak; turn/delivery/ready grant yok, fixture monitor üretime yetkili kanıt olarak bağlanmaz. Chrome scripting API: https://developer.chrome.com/docs/extensions/reference/api/scripting (documentId/documentIds 106+); gerçek Edge F açık.

## Deneysel kullanıcı onaylı gönderim

Explicit per-send, aktif hedef, exact preview, boş taslak, normal görünür send kontrolü ve tek click. Native documentId ve exact sender için tekil authorize/commit handshake, kalıcı AWAITING_EVIDENCE rezervasyonu önce. Yalnız son iki görünür turn kimliği, kendi yeni user mesajıyla yerel tam eşitlik (metin dışarı çıkmaz), yeni assistant ID, generation ve stable completion mevcut proof zincirine; count yalnız durably completed. Ambiguous/stop/restart/limit veya desteklenmeyen DOM'da müdahale, retry yok. Auto ve devir confirm modunda kapalı. Aktif işte 1sn bounded read-only sample, 10dk üst sınır; normal site arayüzü dışında uç nokta yok. Stop native commit grant sonrası click'i geri alamaz, sonuç belirsiz kalır; gerçek saha/uygunluk ve yazılı teyit açık.

- Son tur completion yalnız aynı yeni assistant turn + görünür dar copy-turn-action-button bitiş kontrolü ve generation gözlemi ile; eski user turn yeniden üretimi dışlanır. Gönderim sonrası yalnız aktif belgeye bağlı transient kullanıcı müdahale listener'ları (trusted composer input/Enter ve send/stop/edit/regenerate click, içerik kaydı yok), cleanup ve 10dk TTL/pagehide. Bu dar gözlem gerçek ChatGPT DOM'unun tüm varyantlarını destekleme garantisi değildir; yoksa müdahale.

- Son native grant, taze örnekten en çok 5 sn ve 2 sn saat sapmasıyla sınırlı; önceki document operation marker aktifken yeni gönderim başlatılmaz. UI fixture onaylı mode start (gönderim yok), explicit send, exact prompt, tek grant/commit, tamamlanma ve sayaç doğrulamasını birlikte çalıştırır.

- Onaylı gönderimde başlangıçtaki assistant bitiş kontrolü zorunlu; focus sonrası boş taslak ve önceki user/assistant kimliği yeniden doğrulanır. İlk async grant öncesi geçici kullanıcı müdahale fence kurulur; pre-click başarısızlığında temizlenir. Aktif tek işlemde MutationObserver yalnız turn/control metadata değişikliklerinden gerçek kısa generation örneği yakalar; eşleşen yeni user/assistant, yerel own-prompt equality ve 5 sn/2 sn age-clock şartı. Başlangıç gözlemi kaçtıysa sırf bitiş kontrolünden generation uydurulmaz, mevcut 1.5 sn stabil completion ve exact proof zinciri korunur. Observer bitiş/iptal/pagehide/TTL'de kaldırılır; token metni gözlenmez/aktarılmaz. Gerçek Edge ve izin uygunluğu ayrı.

- Contenteditable desteği: boş editör içinde collapsed selection doğrulaması, sadece senkron kendi insertion input olayı için dar istisna (native execCommand trusted input üretebilir); başka click/key veya sonraki input müdahale olarak kalır. Exact metin doğrulaması ve ikinci grant korunur. Chromium textarea ve gerçek contenteditable DOM fixture ayrı.

- T07 canlı native watchdog: her izin/metadata/injection çağrısı ve aktif gözlem beklemesi 5 sn süre sınırı; iptal AbortController ile bekleyen Promise'i bırakır, native API fiziksel olarak iptal edilemese de geç sonuçlar yeni yetki vermez. Cleanup ayrı bounded best-effort; belge TTL korunur. Exact stop/pause yalnız aynı master canlı işlemini iptal eder, seçili/global stop tüm ilgili hedefi kapsar. Page-side grant 5 sn/2 sn clock sınırı ve final click öncesi kontrol; background grant gecikmesi yeni yetki oluşturmaz. Toplam operation ve proof deadline native observation sonrası da kontrol edilir. Saha açık.

## T07-11 otomatik devam yerel bağlantısı

Gerçek otomatik mekanizma kabulü gelene kadar üretim background yeni coordinator'ı instantiate etmez; `liveAutomatic` ve `automaticEnabled` varsayılan false, capability BLOCKED. Yerel entegrasyon explicit arm ile exact tab/document/turn, değişmez master/prompt/settings ve in-memory yetki bağlar. Tek mevcut live-send/grant/delivery/sayaç motoru kullanılır, aynı belge ve son doğrulanmış turn şartı; başarılı WAITING sonrası mevcut session-clock asgari gecikmesi, tek pump'ta en çok iki bağımsız pending hedef, round-robin dönüş ve bir hedefte tek iş. Alarm/pump tek başına yetki değil, eski/uzun wake ve restart otomatik grant vermez; belirsizlik, exact cancel, limit veya değişen target durdurur. Üretim timer veya yeni izin yok; canlı otomatik gönderim ve devir açık.

- Yerel coordinator mevcut tek alarmın optional `recheck` callback'iyle fixture'da bağlandı; üretimde callback yok. İptal edilen lease'in eski işi temizlenmeden aynı key yeniden arm olmaz; eski job yeni kaydı bozamaz. Üç hedef/iki slot adil kuyruk ve tek hedef hatası izolasyonu test edilir. Alarm yalnız mevcut explicit lease + fresh doğrulama yolunu kontrol eder.

## Kullanıcı yönetimli deneysel otomatik devam

`ol.features.v1` ayrı yerel default-off tercih; yazılı yetki kapsamının açık kullanıcı teyidi ve optional scripting izni ile açılır. Tercih izin belgesi, işlem yetkisi veya otomatik başlatma değildir; yedek/sohbet ayarına girmez. Her auto start/resume aynı etkin tab/document/turn ve değişmez komut için yeni in-memory lease; mevcut scheduler, durable proof ve sayaç. Revocation, stop, permission/route/offline veya worker restart eski lease'i kaldırır; otomatik rearm yok. Aktif tab şartı korunur, batch auto ve rollover auto kapalı. Gerçek uygunluk ve saha bekliyor; kullanıcı bu aşamada etkinleştirmemeli. UI normal/proje/unknown türü yalnız native doğrulanmış scope enum, proje kimliği UI'ya eklenmez; dar satır ve daha okunur metin.

## Otomatik devir yerel işlem sınırı

`handoffSample`: iki taze aynı belge/turn metadata örneği ve saat/güvenli durum; kota/bilinmeyen limit reddi. `handoffReceipt`: exact master/devir/source/candidate/document/scope ve bağlam yöntemi metadata sözleşmesi; biçim doğrulaması gerçek bağlam kanıtı değildir. `reserveAutoRolloverFixture` mevcut policy ile manual override olmadan tek durable pending, `transferAutoRolloverFixture` tek kullanımlık ticket ve mevcut atomik store aktarımı; toplam korunur, yeni segment PAUSED. Yalnız syntheticEvidence + syntheticContinuation; üretim, runtime ve gerçek provider adapter bağlı değil. Gerçek yeni sohbet ve bağlam aktarımı doğrulanmadı.

### Bağımsız onaylı gönderim kapısı

Onaylı canlı gönderim de `ol.features.confirmed.v1` ile varsayılan kapalı; otomatik `ol.features.v1` kaydı ayrı. Dinamik session/live-send/target capability ve grant kontrolü, mode-specific revoke; hazır/bekleyen oturum güvenli pause/uncertain, yeniden etkinleştirme otomatik rearm değil. Runtime ve UI ayrı açık teyit. Yazılı uygunluk ve gerçek saha açık; otomatik devir fixture-only.

## R08 güvenli worker sınırı ve arka plan

`worker-boundary.js` browser-session metadata journal ve epoch-monotonic clock hazırlığı. Yalnız doğrulanmış pozitif count ile WAITING/READY, exact checkpoint/scope/document/turn, checked consume before mutation; in-flight grant veya metin saklanmaz. Henüz production restore bağlanmadı; worker yeniden kurulumunda mevcut güvenli pause korunur. Pinned automatic lease normal tab switch sonrası aynı belge/turn ile devam edebilir; ilk arm ve confirmed grant etkin tab ister, kullanıcı arayüzü veya sekme aktivasyonu zorlanmaz. Gerçek Edge davranışı açık.

## R09 — UI/UX sunum katmanı (onaylı plan, henüz uygulanmadı)

- [Precision Graphite V2.0](ui/PRECISION-GRAPHITE-V2.md), [uygulama planı](ui/R09-UI-WORK-PLAN.md), [DOM başlangıç envanteri](ui/R09-UI-INVENTORY.md). Ortak popup/side panel/standalone kabuk, üç çalışma alanı, dar/geniş yerleşim. UI mevcut v1 mesaj sözleşmesinin tüketicisi; core, services, provider, storage/manifest ve güvenlik motoru korunur. Durum kaynağı servis, görünüm geçişi arming değildir; global stop, açık onay, exact preview ve backup/devir token korunur. Yeni izin/bağımlılık/şema yok. Önceki bölümler tarihsel uygulama aşamalarını anlatır; R09 canlı yetki veya otomatik devir eklemez.
