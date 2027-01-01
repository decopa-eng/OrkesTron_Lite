# OrkesTron Lite — Kanonik iş planı (OLP-001)

Tarih: 2027-01-01  
Ürün hedefi: 1.0.0 · Microsoft Edge / Manifest V3 · yalnız ChatGPT  
Revizyon: OLP-001-R06 · 5.3.0 referansı ve kullanıcı onaylı uzun süreli güvenilirlik kapsamı  
Durum: **UYGULAMA BAŞLADI** · Uygulama turları 6/12 · RELEASE_READY=false  
Güncel başlangıç: T07-06/07 ve T07-08–13 yerel sözleşmeleri; T11 öncesi T07 yeniden ele alınır. Bu dosya güncel çalışma durumu ve kabul kayıtları için tek ana referanstır.

## 1. Değişmez ürün kapsamı

- OrkesTron 5.3.0 referans tabanı. Kullanıcı kendi ortamında otomatik devamın çalıştığını, ancak uzun arka plan süresinde zaman zaman hata oluşabileceğini bildirmiştir; bu kullanıcı kaynaklı referanstır, kesin kök neden veya Lite saha kabulü değildir. Eski motorun davranışı ve gerekli güvenlik kontrolleri referans olarak korunur; izinli ve desteklenen mekanizma doğrulanmadan canlı otomasyon yayınlanmaz.
- Yalnız ChatGPT (normal ve proje içi sohbetler, çoklu sekme). Gemini ve diğer sağlayıcılar, ajan/Manager, görev panosu, proje hafızası, API motoru, Python, bulut, telemetri, harici çalışma zamanı bağımlılıkları, klavye kısayolları, puanlama/istatistik ve görünür sürüm yönetimi kapsam dışı.
- Oturum başlatma, duraklatma, durdurma, açık kullanıcı onayı, zamanlayıcı, kullanıcı tarafından belirlenen devam sayısı (5.3.0'daki sabit 50 tur üst sınırı kaldırılacak), bağımsız ayarlar, toplu kontroller, sesli bildirim, global acil durdurma, anlaşılır durum ve hata bildirimi; manuel/Onaylı ve Otomatik devam ayrı kabul edilir. Belirsizlik, kullanım sınırı, bağlantı kaybı veya kimlik değişiminde güvenli duruş. Yeni başlangıçta kendiliğinden gönderim yok. Mevcut güvenlik mekanizmaları gevşetilmez; erişim sınırları aşılmaz, gizli arayüz veya programatik içerik çıkarımı yok. Kullanıcı kontrollü yerel komut hazırlama/clipboard ve açık manuel teslim alternatifi korunur.
- Profesyonel komut kütüphanesi (OP-01 ULTIMATE, OP-02 DEVELOPMENT, OP-03 AUDIT, OP-04 DEBUG, OP-05 PERFORMANCE, OP-06 RELEASE, OP-07 EXECUTION, OP-08 FINAL CHECK, OP-09 TURBO, OP-10 RESEARCH); kişisel komutlar, favori, varsayılan, sohbet bazlı seçim, düzenleme, ek talimat, dinamik oluşturucu, arka planda katmanlı deterministik birleştirme, tamlık/uzunluk kontrolü, yerel kaydetme, JSON yedekleme. Denetim ve araştırma gibi profiller kullanıcı yetkisini genişletmez; komutlar performans garantisi değildir. TR ana dil, EN hazır komut karşılıkları.
- Tek ana kontrol merkezi, Edge'in yerel yan paneli (sayfayı örtmeden), akıllı araç çubuğu simgesi/rozet, gerektiğinde popup veya ayrı kontrol sayfası. Yan panel desteği yoksa örtmeyen alternatif; web sayfasına örtücü panel eklenmez. Varsayılan sade görünüm, isteğe bağlı dinamik oluşturucu. Komut hazırlama ve gönderme izni birbirinden ayrı.
- Modülerlik: sorumluluklar, veri sözleşmeleri ve test sınırları ayrı; değişiklik etkisi mümkün olan en dar kapsamda tutulur. Aşırı parçalama ve gereksiz soyutlama yok. Vanilla JS/CSS/HTML; üretimde harici bağımlılık yok. Test araçları yalnız geliştirme zamanında olabilir.
- Depo herkese açık, ana OrkesTron deposu özeldir. Kullanıcı 2027-01-01 tarihinde kendi OrkesTron kaynaklarının Lite geliştirmesinde yeniden kullanılmasına izin verdi. Kullanıcıya ait ve yeniden yayımlama yetkisi bulunan kod/varlık doğrudan kullanılabilir; üçüncü taraf bileşenlerin kaynak ve lisans koşulları ayrıca korunur. Yetkisi belirsiz üçüncü taraf içerik açık depoya kopyalanmaz; uygun lisanslı alternatif veya özgün uygulama tercih edilir. Kişisel sohbet metni, kimlik, token, anahtar veya gerçek yedek depoya konmaz. Ana OrkesTron deposuna yazılmaz.

### Kaynak yeniden kullanım politikası (OLP-001-R05)

- Kullanıcı kendi evinde kişisel kullanım için geliştirdiğini ve daha önce birlikte oluşturulan OrkesTron kodunun yeniden kullanılmasına izin verdiğini bildirdi. Bu izin kullanıcının yetkili olduğu özgün kod için kaydedilir; üçüncü taraf haklarını veya lisans yükümlülüklerini ortadan kaldırmaz. Açık GitHub deposu dağıtım niteliği taşır; kişisel kullanım amacı tek başına üçüncü taraf kodunu yayımlama izni değildir.
- Referans erişimi doğrulandı: decopa-eng/Orkestron özel; decopa-eng/OrkesTron_Lite açık; her ikisinde okuma/yazma yetkisi mevcut. 5.3.0 referans commit 3367046f44fe533a1baa692f66c4a0f67d1e980b, manifest blob 074b6ce7b04a34d05a6904a2ec43c05834f85209, manifest sürümü 5.3.0, 55 dosya blob'u. Ağaçta LICENSE/COPYING/NOTICE/third-party adında dosya bulunmadı; bu üçüncü taraf kodu olmadığını veya hakların devredildiğini kanıtlamaz.
- T01'de yalnız gerçekten yeniden kullanılacak parçalar için kısa kaynak/köken/izin kaydı; mevcut kullanıcıya ait bileşenler gereksiz yeniden yazılmaz. İnternetten uygun kod alınırsa lisans ve gerekli bildirimler korunur; lisansı belirsiz veya uyumsuz parçalar kopyalanmaz. Harici çalışma zamanı bağımlılığı yasağı, gizlilik, hizmet koşulları ve güvenlik kontrolleri değişmez.
- Kullanıcı kaynak kullanımına izin vermiştir; bu izin yeni ürünün nihai yayın kabulü veya otomatik devam yönteminin uygunluk kanıtı değildir. Bu tur kaynak kodu aktarılmadı; T01-02 kısmen doğrulandı, seçilecek parçaların köken kontrolü sonraki uygulama adımında yapılır.

### Devam sayısı politikası (OLP-001 kapsam güncellemesi)

Eski 50 tur üst sınırı ürün gereksinimi değildir. Kullanıcı 50'nin üzerinde de pozitif, sonlu bir tam sayı seçebilir; geçerli sayılar sessizce 50'ye kırpılmaz. Varsayılan değer 20 olarak korunabilir; sınır alanı kolayca düzenlenebilir. Sıfır, negatif, kesir, sonlu olmayan veya güvenli sayısal temsil sınırını aşan değerler açıklayıcı hata ile reddedilir. Sayaç ve kullanıcı tarafından belirlenen durma koşulu korunur. Bu değişiklik ChatGPT kullanım sınırlarını, izinleri, güvenlik duruşlarını, açık kullanıcı onayını veya desteklenen entegrasyon gereksinimini değiştirmez.

### Kullanım deneyimi politikası (onaylı UX kapsamı)

P0 — zorunlu günlük kullanım:
- Tek ana kontrol merkezi: açık ChatGPT sekmelerinin listesi, sohbet arama, seçim ve toplu kontrol; müdahale > aktif > duraklatılmış > favori > hazır > tamamlanmış, bilinmeyen ayrı; kararlı eşitlik sırası. İlgili sekmeye tek işlemle geçiş. Seçili sohbetler açıkça gösterilir; filtreli/gizli seçimler yanlış toplu işlem oluşturmaz. Tümünü durdur her zaman görünür ve tek işlem.
- Normal görünüm: sohbet seçimi, profesyonel/kişisel komut, devam sayısı, başlat/duraklat/durdur. Bekleme süresi, bildirim ve dinamik komut oluşturucu gerektiğinde açılan bölümde; ayrı karmaşık mod veya zorunlu sihirbaz yok. Seçilen komut önizlenebilir, aktif oturum ayarı haber verilmeden değişmez.
- Geçerli ayarlar otomatik yerel kaydedilir; sohbet bazlı ayar, varsayılanlar, kişisel ve favori komutlar, son kullanılan komutlar, favori sohbetler, arayüz tercihleri ve son doğrulanmış sayaç korunur. Bozuk değer geçerli kaydı ezmez; depolama hatası açıkça gösterilir. Yeniden açılışta kayıtlı ayarla açık kullanıcı işlemiyle yeniden başlatma/sürdürme; tarayıcı açılışı veya geri yükleme kendiliğinden gönderim başlatmaz.
- Bir sohbetin ayarlarını seçili diğer sohbetlere kopyalama ve toplu ayar uygulama; kopyalanan alanlar ve hedefler belli olmalı, kimlik/sayaç/aktif durum/gönderim izni kopyalanmamalı. Çalışan oturuma değişiklik sessizce uygulanmaz.
- Durumlar anlaşılır metin ve simge ile: hazır, yanıt bekleniyor, bekleme (kalan süre), duraklatıldı, tamamlandı (kullanıcı tur hedefi), müdahale gerekiyor, bağlantı kesildi, kullanım sınırı. Bunlar yalnız doğrulanabilir olaylara dayanır; bilinmeyen durum ayrı gösterilir. Hata nedeni, güvenli duruş ve mümkün olan sonraki işlem kısa açıklanır; teknik ayrıntı isteğe bağlı. Yalnız gerekli yerel bildirim, yinelenen popup ve animasyon yok.

P1 — düşük karmaşıklıklı kullanılabilirlik: favori sohbetler, kompakt görünüm, yazı boyutu ayarı, sistem temasıyla uyumlu açık/koyu tema ve Türkçe/İngilizce arayüz. Ortak UI bileşenleri ve tek durum kaynağı ile uygulanır; yan panel dar ekranında içerik örtülmez, gerektiğinde ayrı kontrol sayfası/popup kullanılır. Zorunlu hesap, ek menü hiyerarşisi, istatistik, puanlama, klavye kısayolu ve gereksiz onay penceresi yok; güvenlik için gereken açık onay korunur.

Ölçülebilir UX kabulü (normal görünüm, görünür kontrol veya kayıtlı ayar hazır; zorunlu güvenlik onayları ayrıca kaydedilir):

| İşlem | En fazla temel kullanıcı işlemi |
|---|---:|
| Kayıtlı ayarla başlatma | 1 |
| Duraklatma | 1 |
| Tümünü durdurma | 1 |
| İlgili sekmeye geçme | 1 |
| Hazır komut değiştirme | 2 |
| Yeni sohbeti varsayılanlarla yapılandırma | 3 |
| Seçili sohbetlere toplu ayar uygulama | 3 |
| Normal günlük kullanım için gerekli ana ekran | 1 |

İşlem sayısı tanımlı başlangıç durumundan sayılır; özel metin yazma, isteğe bağlı düzenleme ve gerekli güvenlik onayı ayrı ölçülür. Bu hedefler henüz ölçülmüş sonuç değildir. Yalnız desteklenen işlemler için geçerlidir; kullanıcı kontrolü ve açık onay azaltılmaz. UX kabul kimlikleri T08/T09 ve T10-04 ile izlenir, T10'da arayüz senaryolarıyla ve T12'de gerçek Edge ortamında doğrulanır.

### OLP-POL-001 — Kapsam dışı özellikler ve ürün sadeliği (zorunlu)

Aşağıdaki özellikler 1.0.0 kapsamı dışındadır; varsayılan olarak geliştirilmez, bağımlılıkları eklenmez ve UI'da yer tutucu olarak sunulmaz. Mevcut onaylı işlevler ve zorunlu güvenlik kontrolleri bu yasaklarla kaldırılmaz.

| Kimlik | Alan | Eklenmeyecek özellikler |
|---|---|---|
| NEG-01 | İlk kullanım | Zorunlu kurulum sihirbazı, eğitim veya tanıtım ekranı, kullanıcı hesabı |
| NEG-02 | Bildirim ve onay | Sürekli açılan bildirimler, başarı popup'ları, gereksiz onay pencereleri, okunmadan kendiliğinden kaybolan hata mesajları. Gerekli güvenlik onayı ve açık hata durumu korunur. |
| NEG-03 | Navigasyon ve ayarlar | Karmaşık menü hiyerarşisi, aynı işlem için farklı ayar ekranları, manuel ayar kaydetme zorunluluğu, gereksiz sürükle-bırak, ayrı basit/profesyonel çalışma modları, klavye kısayolları |
| NEG-04 | Görsel arayüz | ChatGPT öğelerini örten panel, gereksiz animasyon, belirsiz yalnız-simge kontrolleri, çok sayıda hazır tema. Standart açık/koyu tema ve onaylı akıllı tarayıcı simgesi korunur. |
| NEG-05 | Komut kütüphanesi | Yüzlerce mükerrer hazır komut, karmaşık kategori ağacı, komut mağazası/paylaşım platformu, komut betik dili, zorunlu dinamik oluşturucu, harici AI ile komut üretme |
| NEG-06 | Komut ve ayar kontrolü | Kullanıcıdan habersiz komut veya ayar değiştirme, otomatik komut seçimi/değişimi, komut performans puanlama/sıralama, görünür ayrıntılı komut sürüm geçmişi ve token analiz ekranı. Temel bütünlük kontrolü, deterministik oluşturucu ve dahili şema sürümü korunur. |
| NEG-07 | Çalışma zamanı | React/Angular/Vue, harici sunucu, bulut senkronizasyonu, harici API/CDN/yazı tipi/simge servisi, gereksiz izinler veya harici çalışma zamanı bağımlılığı |
| NEG-08 | Kaynak kullanımı | Telemetri, kullanıcı davranışı takibi, sürekli arka plan veri toplama, sürekli arayüz yenileme, uzun süreli ayrıntılı işlem kayıtları ve gereksiz önbellek sistemleri. Yalnız gerekli, sınırlı yerel hata tanılama ve görünür sayaç güncellemesi korunur. |
| NEG-09 | Mimari | Aşırı modülerleştirme, gereksiz soyutlama ve kullanılmayan geleceğe dönük altyapı. Onaylı bağımsız modüller ve kararlı sözleşmeler korunur. |
| NEG-10 | Sohbet kapsamı | Sohbet geçmişini arşivleme, sohbet mesajlarını kopyalayıp yerel olarak saklama, proje/görev yönetimi, AI ajanları, ChatGPT işlevlerinin yeniden geliştirilmesi, diğer AI sağlayıcıları. Kullanıcının kendi komut metni ve gerekli oturum ayarları yerel olarak saklanabilir. |
| NEG-11 | Kullanıcı kontrolü | Otomatik model değiştirme, otomatik yeni sohbet oluşturma veya sohbet kapatma, tarayıcı açılışında izinsiz oturum/gönderim başlatma, kullanım sınırlarını aşma veya güvenlik kontrollerini gevşetme |
| NEG-12 | Ticari/sosyal özellikler | Reklamlar, premium özellik kilitleri, üyelik ve abonelik, lisans sunucusu, değerlendirme isteyen popup'lar, sosyal medya, istatistik/puanlama ekranı, ödül ve başarı rozeti. İşlevsel tarayıcı durum rozeti kapsamda kalır. |

### OLP-POL-002 — Yeni özellik kabul filtresi (Feature Gate)

Her yeni özellik veya kapsam genişletmesi için aşağıdaki sekiz sorunun cevabı belgelenir. Mevcut onaylı gereksinimler uygulanırken yeniden kapsam onayı gerekmez.

1. Kullanıcıya somut fayda sağlıyor mu?
2. İş kalitesi veya güvenilirliği artırıyor mu?
3. Kullanımı kolaylaştırıyor ya da gerekli bir sorunu çözüyor mu?
4. Mevcut bir özellik aynı ihtiyacı zaten karşılamıyor mu?
5. Modüler mimariyi ve veri/işlem sözleşmelerini koruyor mu?
6. Kaynak tüketimi ve bakım maliyeti faydasına göre kabul edilebilir mi?
7. Harici çalışma zamanı bağımlılığı olmadan uygulanabiliyor mu?
8. Ürünün onaylı temel kapsamına uygun mu?

Yeni isteğe bağlı özellik ancak tüm kriterler karşılanıyor ve kullanıcı kapsam değişikliğini onaylıyorsa eklenir. Zorunlu güvenlik/güvenilirlik düzeltmeleri isteğe bağlı özellik sayılmaz; gerekçesi ve etkisi kaydedilir, kapsam dışına taşan çözüm sessizce uygulanmaz. Hiçbir istisna kullanıcı güvenliği, veri gizliliği, hizmet kuralları veya mevcut yasakları geçersiz kılmaz. Onaylı gereksinimi kaldırmak veya değiştirmek de kapsam değişikliğidir.

### OLP-POL-003 — Mühendislik ilkeleri

KISS (en basit doğru çözüm), YAGNI (gereksiz geliştirme yok), SRP (tek temel sorumluluk), DRY (anlamlı tekrarları azalt), Fail-safe (belirsizlikte güvenli duruş), Least Privilege (minimum izin), Privacy by Design (veri gizliliği) ve Progressive Disclosure (gelişmiş seçenekler gerektiğinde görünür). Bu ilkeler performans, bakım kolaylığı, modülerlik ve kullanıcı deneyimiyle birlikte değerlendirilir; sayısal hedef veya kusursuzluk iddiası kanıt olmadan üretilmez.

NEG-01–NEG-12 bu plandaki kabul matrisinde T01-04 ve T10-01 ile izlenir. İlgili paketlerin kapsam incelemesinde uygulanır; T10'da tek toplu kapsam denetimi ve T11'de paket içeriği kontrolü yapılır. T12 yalnız gerçek saha gerektiren davranışları doğrular. Feature Gate için ayrı UI, puanlama sistemi veya çalışma zamanı modülü oluşturulmaz; bu bir geliştirme politikasıdır.

### Dayanıklılık ve görünmeyen kullanılabilirlik gereksinimleri

- Kurtarma: kayıtlı ayar ve doğrulanmış sayaç; yeniden açılışta açık kullanıcı işlemiyle sürdürme. Çift işlem ve aynı sohbetin birden çok sekmede açılması güvenli tek oturum olarak ele alınır. Kapanan sekme listeden çıkarılır, kayıtlı ayar yanlış sohbete bağlanmaz.
- Sıralama: müdahale gereken, aktif, duraklatılmış, favori, hazır, tamamlanmış; ilk eşleşen öncelik, her sohbet bir satır, kararlı eşitlik sırası. Mevcut favori ve arama işlevi korunur.
- Son geçerli ayar, hedefli sıfırlama, komut düzenlemesinde geri alma, toplu işlem sonucu, tam başlık erişimi, odak/kaydırma konumu ve boş liste açıklaması mevcut modüllerde karşılanır.
- Bildirimler: normal devam, yanıt bekleme, sayaç ve kayıt sessiz; tamamlanma, müdahale, beklenmedik hata ve doğrulanmış kullanım sınırı için varsayılan yerel bildirim; aynı olay tekrar bildirilmez; tercih ve gerekli güvenlik uyarısı korunur.
- Güncelleme ve kesintide şema uyumu, son geçerli kayıt, güvenli geri dönüş; sistem ölçeklendirmesi, DPI, çoklu monitör ve erişilebilirlik. Ayrı kurtarma/güncelleme/istatistik ekranı veya yeni büyük modül yok.

### OLP-001-R06 — Kullanıcı onaylı uzun süreli çalışma paketi

2027-01-01: Kullanıcı, Smart Tab Protection, isteğe bağlı sistem uyku koruması, Response Monitor, Command Dispatcher, Delivery Verification, Smart Scheduler, Watchdog/Crash & Network Recovery ve Resource Governor/tanılama önerilerinin iş planına ve kabul kriterlerine işlenmesini onayladı. Bunlar T07 içinde mevcut çekirdeğin tamamlanmasıdır; ayrı ürün, başka sağlayıcı veya yeni ana ekran değildir. 5.3.0 kaynak referansı `3367046f44fe533a1baa692f66c4a0f67d1e980b`; mevcut saf lifecycle ve frozen/discarded düzeltmelerinin 59 testlik CI #20 kanıtı korunur, yeni işlevler uygulanmış sayılmaz.

- Native sekme koruması, yalnız çalışmakta olan seçili doğrulanmış hedef; tarayıcının site istisnası kullanıcıya anlatılır, eklenti genel enerji/uyku politikasını değiştirmez. Otomatik bellekten çıkarma, sekme donması, cihaz uykusu üç ayrı durumdur. Kısıtlı API sonucu doğru gösterilir. Sistem uyanıklığı yalnız isteğe bağlı ve aktif oturum süresince; ekran açık tutulmaz.
- Manuel hazırlama mevcut davranışta kalır. Onaylı ve otomatik devam zorunlu ürün hedefi, 5.3.0 davranış dizisi referans; kullanıcı izni hizmet sağlayıcı uygunluğunun kanıtı değildir. Canlı tamamlanma/gönderim/teslim için belgelenmiş izinli mekanizma bulunamazsa ilgili alt kabul BLOCKED, üretim yolu devre dışı. Salt yerel fixture, kullanıcı tarafından açık manuel teslim veya eski sürümün çalışması canlı PASS değildir. ChatGPT içeriğini programatik çıkarmak, gizli API ve kullanım/safety sınırını aşmak yasak; bu değişmez.
- Yeni ayarlar yalnız mevcut gelişmiş bölümde; akıllı koruma durumu/uyku uyarısı/son hata mevcut satır, rozet ve teknik ayrıntıda. Kişisel kullanım onayı var; görünür yeni tanılama ekranı, sürekli log, sahte ses/video, sürekli keepalive, otomatik odak/yenileme, tüm tarayıcı uyku ayarını kapatma yok.
- Varsayılan kapalı sistem güç koruması; geçici sekme koruması yalnız açıkça etkin oturumlarda. Önerilen ilk tanılama sınırları 100 olay/64 KiB/24 saat; kuyruk ve watchdog eşikleri ölçüm ve riskle ayarlanır, kullanıcı tur hedefi veya platform kotası değildir. 24 saat gerçek saha kabulü, 48–72 saat ek saha hedefi (isteğe bağlı), 72 saat sentetik kesinti ayrı kanıt. Bunlar hedef, gerçekleşmiş sonuç değildir.

Feature Gate — sekiz sorunun karşılığı (somut fayda, kalite, kullanım, mükerrer olmama, modülerlik, maliyet/fayda, bağımlılıksızlık, kapsam) aşağıdadır. Teknik maliyet ve uyumluluk uygulamada ölçülecek; kullanıcı kapsamı onayladı, gerçek sağlayıcı izni yerine geçmez.

| Grup / AC | Fayda ve kalite | Kullanım ve mevcut işlevden farkı | Modül ve maliyet | Bağımlılık ve kapsam |
|---|---|---|---|---|
| T07-06/07 | Uzun arka plan, kaynak koruması | Etkin hedefe özel otomatik bırakma; mevcut uyku algılaması önleme değil; güç opt-in | Native tab/power servis sınırı; genel ayar değişmez, pil/RAM ölçülür | Native destek varsa; çalışma zamanı kütüphanesi yok, ChatGPT odaklı |
| T07-08/09/10 | Doğru tamamlanma, teslim ve sayaç | Manuel hazırlama yerine ayrı onay/otomatik uygunluğu; kullanıcı taslağı korunur | Adaptör + mevcut session/operation sözleşmesi; izin ve maliyet kapısı | Harici AI/API motoru yok; yalnız izinli yöntem, aksi BLOCKED |
| T07-11/12 | Gecikme/kopma ve belirsiz işlem güvenliği | Mevcut saf guard'ın bütünleşmesi; ayrı ekran yok | Tek scheduler/queue ve mevcut kurtarma; aktif hedefe sınırlı maliyet | Native olaylar, varsa alarms; hizmet kısıtı aşılmaz |
| T07-13 | Takılma teşhisi ve kaynak tüketimi | Mevcut hata ayrıntısı/rozet genişler; telemetri veya istatistik ekranı değil | Sınırlı yerel ring buffer, mevcut T10 ölçümü; kaynak sınırı | Üretim bağımlılığı yok; gizlilik/NEG-08 ve 10 korunur |
| T12-05 | Uzun süre gerçek cihaz kanıtı | Mevcut T12 kabulüne bir ortak senaryo; mükerrer saha yok | Aynı RC, ortak test planı; doğal kullanım içinde 24 saat | Kullanıcının Edge/Windows ortamı; limit zorlanmaz |

## 2. Uygulama sözleşmesi

Her tur bir kapsam paketi; 12 paket öngörülür, süre veya tek konuşmada bitirme garantisi değildir. Bir paketin tamamlanması birden fazla konuşma turu gerektirebilir; gerekirse bölünür ve neden kaydedilir. Her yeni tur başında HEAD, WORK_PLAN.md ve önceki kanıtlar okunur. Mevcut geçerli sonucu tekrar üretmek yerine yeni değişiklik ve risk esas alınır. Çözülebilen kusurlar aynı turda giderilir; kaynak/araç/izin/saha engeli gerçek durumuyla kaydedilir, kanıt üretilmiş gibi gösterilmez.

Durumlar: OPEN / IN_PROGRESS / BLOCKED / FAIL / PASS. NOT_TESTED kanıt seviyesidir, PASS değildir. PASS yalnız teslimat mevcut, kabul kriterleri karşılanmış ve kanıt okunabiliyorsa verilir. BLOCKED, PASS değildir. Bağımsız işler engellenmiş bağımlılığa dokunmadan ilerleyebilir. Zorunlu kapı atlanmaz; kapsam değişikliği OLP-POL-002 Feature Gate ve kullanıcı onayıyla revize edilir. Uygulama turu yüzdesi = PASS paket sayısı / 12; bu efor, kalite veya yayın hazır olma yüzdesi değildir. Ürün gereksinimleri aşağıdaki kabul matrisiyle takip edilir. Paket PASS tüm görevlerin ve gereken kanıt türlerinin PASS olmasına bağlıdır. Yerel teslimat hazır fakat saha bekliyorsa IN_PROGRESS (yerel hazır); gerçek engel varsa BLOCKED. İlerleme yüzdesi yalnız PASS paketlerine göre, alt görev PASS sayısı ayrıca raporlanır.

Her paket için: önce hedef/sınır, ardından minimal ama eksiksiz uygulama, kaynak incelemesi, gerekli regresyon, düzeltme, etkilenen doğrulamanın tekrarı, commit/readback, durum ve sonraki adım. Gereksiz tekrar testleri, salt kozmetik revizyon ve ölçümsüz optimizasyon yok. Üretim dosyalarıyla ilgili her değişiklik izlenebilir commit'te olmalı; eşzamanlı başka değişiklik varsa ezilmez. Tam yerel test yalnız entegrasyon/RC kapılarında veya risk gerektirirse. Gerçek cihaz ve Edge saha kabulü en sonda; kullanıcıdan aynı geçerli kanıt tekrar istenmez. Test aracına erişim yoksa NOT TESTED/BLOCKED olarak kaydedilir. Kullanıcı ücretsiz GitHub runner ve ücretsiz depo özelliklerine izin verdi. Public depoda standard GitHub-hosted runner, gerekli kaynak testleri için kullanılır; ücretli/larger runner, ücretli servis ve gereksiz CI yok. Üretim bağımlılığı eklenmez.

## 3. Uygulama paketleri ve eksiksiz kabul matrisi

12 paket, 64 alt görev, 64 benzersiz kabul kimliği. Görev durumları aşağıdaki matris ve kanıt kayıtlarında izlenir. Bu liste gereksinim ve kabul için tek ana kaynaktır; T01'de yeniden sıfırdan plan yazılmaz. T01 yalnız referans, izin, mekanizma ve ortamı kanıtlar ve gerekirse belgeli kapsam değişikliğini kullanıcıya sunar.

| Paket | Hedef | Bağımlılık / giriş | Alt görev | Durum | PASS |
|---|---|---|---:|---|---|
| T01 | Kaynak temeli ve gereksinim | — | 5 | PASS | 5/5 |
| T02 | Modüler temel | T01 | 4 | PASS | 4/4 |
| T03 | Yerel depolama ve kurtarma | T02 | 6 | PASS | 6/6 |
| T04 | Profesyonel komut kütüphanesi | T03 | 4 | PASS | 4/4 |
| T05 | Dinamik oluşturucu | T04 | 3 | PASS | 3/3 |
| T06 | Oturum çekirdeği ve güvenlik | T02,T03,T04 | 5 | PASS | 5/5 |
| T07 | ChatGPT adaptörü ve uzun süreli güvenilirlik | T06,T01 | 13 | BLOCKED | 1/13 |
| T08 | Ana kontrol merkezi | T03,T04,T05,T06,T07:sözleşme | 6 | IN_PROGRESS | 0/6 |
| T09 | Yan panel, rozet, bildirim | T08 | 5 | IN_PROGRESS | 0/5 |
| T10 | Entegrasyon ve kalite | T02–T09:uygulanmış kapsam | 5 | IN_PROGRESS | 0/5 |
| T11 | Sürüm adayı ve paket | T10:yerel kapı | 3 | OPEN | 0/3 |
| T12 | Saha kabulü ve nihai yayın | T11; canlı alt kabul için T07:uygunluk | 5 | OPEN | 0/5 |

### Yürütme sırası ve kapılar

- T01 plan onayıyla başlar. T01'de kaynak yeniden kullanım ve otomatik yol kararı belgelenir; izin/uygunluk yoksa ilgili alt görev BLOCKED kalır, bağımsız yerel paketler güvenli sınırda ilerleyebilir. T02 için gerekli mimari kararlar ve çalışma ortamı yeterli olmalı; yasaklı kaynağa bağımlılık olmaz.
- T03–T06 sırayla ilgili modülleri tamamlar. T07: adaptör sözleşmesi, keşif ve kullanıcı kontrollü manuel hazırlama yerel olarak tamamlanabilir; canlı Onaylı ve Otomatik mod kabulü ayrı ve koşullu. T08–T10 yalnız gerekli sözleşmeler ve yerel teslimatlar hazırsa ilerler; T07'nin canlı/izin blokajı UI'yı sahte aktif göstermez.
- R06 önceliği: T07-06 ve 07 native koruma bağımsız; T07-08 gözlem sözleşmesi ve uygunluk kontrolü önce, T07-09/10 işlem sözleşmesi bunun üzerinde; T07-11 mevcut zamanlayıcı/sıra, T07-12 kurtarma ve T07-13 ölçüm/tanılama ile bütünleştirilir. T07-03/04 izinli mekanizma bulunana kadar BLOCKED, yerel fixture işleri paralel ilerleyebilir. T08/T09 yalnız etkilenen görünüm ve bildirimleri günceller. T10 etkilenen kabulü yeniden alır.
- T11 yerel kabul kapısı: R06 zorunlu ve tamamlanabilir S/U/I kontrolleri karşılanmış, kritik/yüksek açık yerel kusur yok, bilinen F/uygunluk blokajları görünür. T11 şu an ertelenmiştir; T07 yerel geliştirmesi ve T10 etkilenen kalite kanıtları tamamlanmadan başlanmaz. Uygunluk blokajı kalırsa yalnız açık kullanıcı kararı ile eksik geliştirme RC'si hazırlanabilir; engelli özellik hazır ilan edilmez.
- T12 bağımsız saha kontrolleri için gerçek RC yeterli; yalnız T12-03 ve T12-05'in canlı işlem bölümleri için izinli mekanizma kanıtı gerekir. Kullanıcıya saha senaryoları bir kez toplu verilir; engelli otomatik yol için sahte veya riskli test istenmez. Nihai kapı tüm zorunlu AC ve kullanıcı yayın yetkisi olmadan kapanmaz.
- F işareti içeren görevlerin yerel parçası ilgili pakette, saha parçası T12'de tamamlanır. T08/T09 ve diğer paketlerin yerel hazırlığı T10/T11 için yeterli giriş olabilir; bu durum tam PASS değildir. T12 başlaması için T11'in gerçek RC paketi ve yerel kabulü gerekir; T07 canlı sonucu T12'de alınır, T12'nin önkoşulu olarak önceden canlı PASS aranmaz. Böylece döngüsel kabul bağımlılığı yoktur.
- Kullanıcı "devam et" dediğinde ilk uygun açık alt görevlerden anlamlı bir grup işlenir; bir paket içinde birden fazla konuşma turu gerekebilir. Bitirilemeyen işi yarım commit ile hazır gösterme; durum ve kanıt kaydını güncelle.

### T01 — Kaynak temeli ve gereksinim

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T01-01 | 5.3.0 referansını sabitle | AC-T01-01 | Kaynak commit/tree/manifest sürümü ve ilgili dosya envanteri okunabilir; kullanıcı saha bildirimi ayrı; kaynak kodu yayınlanmaz | S | PASS |
| T01-02 | Yayın ve yeniden kullanım yetkisi | AC-T01-02 | Kullanıcının kendi koduna ilişkin izni ve açık depo riski kayıtlı; yeniden kullanılacak parçaların kökeni kontrol edilir; üçüncü taraf lisans/atıf koşulları korunur; belirsiz parça aktarılmaz, uygun alternatif veya özgün uygulama seçilir; kişisel veri ve gizli bilgi yayımlanmaz; kaynak aktarım yetkisi kapsamı aşılmaz | S | PASS |
| T01-03 | Desteklenen entegrasyon kararı | AC-T01-03 | ChatGPT için güncel resmi belge/koşul, izinli mekanizma ve yetki sınırı kaydedilir; otomatik yol kanıtlanamıyorsa BLOCKED kararı; DOM sözleşmesi varsayılmaz; manuel alternatif ayrı | S | PASS |
| T01-04 | Gereksinim ve kabul envanteri | AC-T01-04 | Bu plandaki tüm görevler, NEG ve politikalar kimlikli; plan değişikliği yetkisi ve kapsam belirli; her kriterin kanıt yeri belli | S | PASS |
| T01-05 | Uygulama araçları ve test sınırı | AC-T01-05 | GitHub yazma, yerel araç/test/ZIP aktarım olanakları ve Edge saha erişimi ayrı kaydedilir; olmayan imkan için gerçekçi BLOCKED veya NOT_TESTED; repo public, yalnız izinli içerik; otomatik destek bulunamaması ayrı ürün blokajı | S | PASS |

### T02 — Modüler temel

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T02-01 | MV3 ve proje iskeleti | AC-T02-01 | Manifest şeması ve tüm giriş/varlık yolları geçerli; üretim bağımlılığı 0; ChatGPT dışı host 0; gerekli izinler gerekçeli | S,U | PASS |
| T02-02 | Modül sınırları ve veri sözleşmesi | AC-T02-02 | Core, adapter, prompts, services, UI ayrı; tek durum sahibi; çevrimsel bağımlılık 0; doğrudan UI depolama/iş mantığı yok; mesaj ve hata şeması doğrulanır; her sözleşmede sahibi, girdi/çıktı, hata kodu, izin ve değişim sınırı belirtilir; adaptör yerine sentetik fixture takılabilir | S,U | PASS |
| T02-03 | Platform yaşam döngüsü ve mesajlaşma | AC-T02-03 | Servis çalışanı kapanıp açıldığında geçerli durum okunur; geçersiz/eskimiş mesaj reddedilir; yabancı kaynak işlem yetkisi kazanmaz; UI'dan gelen eylem ve sağlayıcı geri bildirimi farklı tür; bilinmeyen sürüm güvenli hata; yetki veren sahte UI mesajı kabul edilmez | U | PASS |
| T02-04 | Test altyapısı ve iskelet kontrolü | AC-T02-04 | Yerel sentetik test komutu ve fixture örneği çalışır; statik manifest kontrolü ile gerçek tarayıcı yükleme ayrılır; yerel Edge yoksa saha kontrolü T12'ye atanır | S,U | PASS |

### T03 — Yerel depolama ve kurtarma

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T03-01 | Şema ve varsayılanlar | AC-T03-01 | Geçerli kayıtlar okunur; 20 varsayılan tur, 1/49/50/51/1000 geçerli; sıfır, negatif, kesir, NaN, sonsuz ve güvenli tamsayı dışı reddedilir; 50'ye kırpma yok | U | PASS |
| T03-02 | Otomatik kayıt ve izolasyon | AC-T03-02 | Geçerli ayar otomatik kaydedilir; iki sohbet ayrıdır; bozuk veri geçerli ayarı ezmez; eşzamanlı yazımda kayıp yok; depolama hatası görünür; tab kimliği kalıcı sohbet kimliği yerine kullanılmaz; kimlik doğrulanamazsa oturum ayarı bağlanmaz | U | PASS |
| T03-03 | Kalıcılık ve oturum kurtarma | AC-T03-03 | Sohbet ayarı, doğrulanmış sayaç, favori, dil/tema/ölçek ve kişisel komutlar yeniden açılışta korunur; gönderim izni geri yüklenmez; açık eylem olmadan gönderim yok; sayaç veya aktif oturum kimliği çelişiyorsa sürdürme yerine müdahale durumu | U,I | PASS |
| T03-04 | Güncelleme ve şema geçişi | AC-T03-04 | Eski desteklenen şemadan geçiş tekrar çalıştırılabilir; geçersiz/gelecek şema güvenli reddedilir; yarıda kesilen geçişte son geçerli veri korunur; sürüm düşürme sınırı belgeli; geçiş öncesi doğrulanmış kopya, geçiş sonrası doğrulama ve başarısızlıkta geri dönüş; gelecekteki sürüm veri şeması otomatik düşürülmez | U | PASS |
| T03-05 | Kopyalama ve sıfırlama | AC-T03-05 | Sadece izinli ayarlar seçili hedefe kopyalanır; kimlik, sayaç, aktif durum ve izin taşınmaz; sıfırlama yalnız hedef sohbeti etkiler; çalışan oturum sessiz değişmez | U | PASS |
| T03-06 | JSON yedekleme ve geri yükleme | AC-T03-06 | Yerel dışa aktarım ve geçerli içe aktarım eşdeğer; bozuk/aşırı büyük/uyumsuz dosya, zararlı alanlar ve çakışmalar güvenli ele alınır; hata mevcut kaydı bozmaz; otomatik gönderim yetkisi içe alınmaz; içe aktarım öncesi boyut ve şema kontrolü; izinli alanlar dışında içerik işlenmez; değişiklik öncesi özet ve açık onay | U,I | PASS |

### T04 — Profesyonel komut kütüphanesi

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T04-01 | 10 hazır komut TR/EN | AC-T04-01 | OP-01–10 kimliği sabit; her dilde 10 eksiksiz metin; hedef, doğruluk, kapsam, doğrulama, durma ve rapor göreve uygun; audit yetki genişletmez; kanıtsız mükemmellik iddiası yok; kütüphanede OP-01 ULTIMATE varsayılanı; OP-06 nihai ürün; OP-09 kısa sürüm; kapanış talimatı kullanıcı tarafından isteğe bağlı açık seçimle hazırlanır | S,U | PASS |
| T04-02 | Kişisel komut CRUD ve geri alma | AC-T04-02 | Oluşturma/düzenleme/silme, önceki geçerli düzenlemeye dönme ve fabrika metnini geri alma; hazır kaynak değişmez; silinen seçime anlaşılır güvenli varsayılan; aktif oturum etkilenmez; silme/düzenleme hatasında önceki geçerli kayıt korunur | U | PASS |
| T04-03 | Favori, son kullanılan ve varsayılan | AC-T04-03 | Yerel favori, son kullanılan ve varsayılan komutlar doğru sırada; sohbet bazlı seçim varsayılandan bağımsız; kayıtlı kimlik silinirse açık durum | U | PASS |
| T04-04 | Komut bütünlüğü ve önizleme | AC-T04-04 | Boş, sınır altı/üstü, Unicode ve satır sonu testleri; seçilen/önizlenen/kaydedilen/hazırlanan nihai metin eşit; sessiz kırpma yok; kullanıcı izni dışında değişiklik yok | U,I | PASS |

### T05 — Dinamik oluşturucu

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T05-01 | Katmanlı deterministik oluşturma | AC-T05-01 | Görev türü, derinlik, ilkeler, rapor ve ek talimat aynı girdide aynı sonucu verir; seçilmeyen ilkeler yok; mükerrer sabit kurallar birleştirilir; harici AI yok | U | PASS |
| T05-02 | Görev yetkisi ve tutarlılık | AC-T05-02 | Denetim/araştırma salt-okunur profillerine değişiklik talimatı otomatik eklenmez; bilinen çakışmada uyarı; serbest metin anlamsal denetim garantisi yok; kullanıcı kapsamı genişletilmez; serbest ek talimat gövdesi önizlemede eksiksiz; yetkiyi belirleyen kontrol komut metnine bırakılmaz | U,S | PASS |
| T05-03 | Önizleme, kayıt, kullanma | AC-T05-03 | Son metin gösterilir ve T04 doğrulaması uygulanır; kişisel komut olarak kaydedilir veya açık seçimle kullanılır; reset varsayılanlara döner; aktif oturum sabit kalır; oluşturucu zorunlu değil | U,I | PASS |

### T06 — Oturum çekirdeği ve güvenlik

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T06-01 | Durum makinesi ve kullanıcı kontrolü | AC-T06-01 | Hazır/bekleme/duraklatılmış/durdurulmuş/tamamlanmış/müdahale durumları tanımlı; geçersiz geçiş reddedilir; durdurma ve acil durdurma kullanıcı kontrolünde; sahte başarı yok; aktif oturum komut/ayar görüntüsü sabit; düzenleme sonraki açık başlangıca uygulanır | U | PASS |
| T06-02 | Sayaç ve zamanlayıcı | AC-T06-02 | Yalnız doğrulanmış işlem sayılır; aynı kanıt tekrar sayılmaz; 49/50/51/1000 ve güvenli tamsayı sınırında taşma yok; durma hedefi, bekleme ve iptal sentetik saatle doğru; sistem saati değişimi, geç/tekrar olay ve askıdan dönüşte sahte artış veya otomatik yeniden işlem yok | U | PASS |
| T06-03 | Çift işlem ve çoklu sekme izolasyonu | AC-T06-03 | Aynı sohbetin iki görünümü, çift tıklama, iki UI, eşzamanlı olay tek işlem yetkisi; farklı sohbet bağımsız; belirsiz sonuç yeniden gönderime dönüşmez; farklı UI veya sekmeden aynı hedefe eşzamanlı başlatma ikinci etkin oturum yaratmaz | U,I | PASS |
| T06-04 | Oturum kurtarma ve kopma | AC-T06-04 | Kayıtlı komut/sayaç güvenli geri okunur; kimlik değişimi, sekme kapanması, bağlantı veya platform sınırı belirsizliğinde durur; yeniden açılışta açık kullanıcı işlemi gerekir | U,I | PASS |
| T06-05 | Toplu durdurma ve yaşam döngüsü | AC-T06-05 | Seçili/toplu durdurma ve global acil durdurma sonrasında bekleyen yeni işlem yok; eski/gecikmiş olaylar yeni oturumu değiştirmez; işlem sonrası kanıt kaydı tutarlı; durdurma daha önce tamamlanmış işlemi geri almış gibi gösterilmez; devam eden belirsiz işlem ayrı durum | U,I | PASS |

### T07 — ChatGPT adaptörü

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T07-01 | Sekme keşfi ve hedef kimliği | AC-T07-01 | Yalnız izinli ChatGPT sekme metadata'sı; normal/proje sohbetleri, başlık değişimi ve kapanış ayrılır; belirsiz kimlikte eylem yok; sohbet metni toplanmaz; izinli metadata yetersizse kimlik belirsiz olarak işaretlenir; geçici sekme kimliği ile yanlış birleştirme yapılmaz | U,I,F | IN_PROGRESS |
| T07-02 | Kullanıcı kontrollü manuel hazırlama | AC-T07-02 | Seçili sohbet ve tam komut önizlemesi; açık kopyala/hedefe geç işlemi; gönderim kullanıcı tarafından; kopyalama başarıyla gönderilmiş gibi sayılmaz | U,I,F | IN_PROGRESS |
| T07-03 | Onaylı devam uyumluluğu | AC-T07-03 | T07-08/09/10/11/12 yerel sözleşmesi ve desteklenen, izinli yol; her işlem için açık kullanıcı onayı ve ayrı gerçek sonuç kanıtlıysa ayrı mod kabulü; destek yoksa BLOCKED ve UI doğru durumu gösterir; manuel hazırlama PASS tek başına bu modu kapatmaz | S,I,F | BLOCKED |
| T07-04 | Otomatik devam uygunluğu | AC-T07-04 | T07-08/09/10/11/12 yerel sözleşmesi, açık başlangıç ve yalnız belgelenmiş izinli yol varsa ayrı canlı kabul; yoksa BLOCKED; 5.3.0 kullanıcı bildirimi veya sentetik test tek başına PASS değildir; erişim/kullanım sınırı atlatılmaz | S,I,F | BLOCKED |
| T07-05 | Adaptör arıza sözleşmesi | AC-T07-05 | Bilinmeyen durum, bağlantı kaybı, izin reddi, limit ve yanlış hedef güvenli durum kodlarına dönüşür; erişilemeyen olay uydurulmaz; UI/çekirdek sözleşmesi sabit | U,I | PASS |

| T07-06 | Smart Tab Protection | AC-T07-06 | Aktif, açıkça başlatılmış, doğrulanmış ChatGPT hedefinde native tabs.update autoDiscardable=false destekleniyorsa önceki değer ve sahiplik kaydı alınır, sonuç readback ile doğrulanır; sadece seçili çalışan hedefler korunur. Son etkin oturum bitince/durunca/duraklayınca/engellenince veya izin kapanınca bırakma/geri yükleme denenir, önceden false olan değer değiştirilmez; yeniden açılışta doğrulanabilen eski sahiplik temizlenir, farklı/yeniden kullanılan tab kimliğine yazılmaz; kullanıcı dışarıdan değiştirdiğinde sahiplik bırakılır. Frozen, discarded, loading ve API desteği yokluğu ayrı; otomatik discard koruması dondurma garantisi değildir. Edge site istisnası yalnız kullanıcı tarafından, rehber ile; genel ayar, zorla odak/yenileme, sahte etkinlik yok. İki hedef, bir hedef kapanışı, izin reddi, restart, kullanıcı override ve diğer site etkilenmemesi test edilir; geri yükleme doğrulanamazsa uyarı ve elle geri alma yolu. | S,U,I,F | IN_PROGRESS |
| T07-07 | İsteğe bağlı sistem uyku koruması | AC-T07-07 | Varsayılan kapalı, açık kullanıcı tercihi ve native power izni/desteği varsa sadece doğrulanmış etkin oturum varken system düzeyi istenir, display düzeyi istenmez; monitör kapanmasına engel olmaz. Tek ortak istek, iki oturumdan biri durunca diğerini korur; son oturum durunca/tamamlanınca/duraklayınca/engellenince veya tercih/izin kapanınca release çağrılır; restart/reload/disable sonrası yeniden otomatik arming yok, API'nin yaşam döngüsü sınırı ve elle geri alma rehberi açık. API yok/reddedildiyse özellik desteklenmiyor/kapalı, yanlış başarı yok; enerji tasarrufu ve pil etkisi belirtilir. Native API çağrıları, yarış, release ve gerçek Edge/Windows davranışı test edilir; zorunlu uyku/kapak kapatma veya işletim sistemi politikası üzerinde garanti yok. | S,U,I,F | IN_PROGRESS |
| T07-08 | Response Monitor — tamamlanma sinyali | AC-T07-08 | 5.3.0 davranışı referans; gözlem sözleşmesi üretimde yalnız doğrulanmış izinli mekanizmaya bağlanır. Üretim halinde yanıt başlama/bitiş, kullanıcı müdahalesi, hazır/uygunsuz/bilinmeyen durum ayrılır; sabitlik, yeni tur bağı ve taze sinyal olmadan tamamlanma iddiası yok; timer tek başına kanıt değil. Sohbet yanıtı/metni, geçmiş, token, gizli uç nokta veya programatik Output çıkarımı yok. Çelişen sinyal, kesinti, arayüz değişimi, bilinmeyen hedef ve tekrar eski olayda güvenli bekleme/müdahale; gözlem yalnız aktif hedefte, pasif durumda kaldırılır. Sentetik 5.3.0 yaşam döngüsü ve izinli gerçek sinyal ayrı kabul; uygunluk yoksa canlı bölüm BLOCKED. | S,U,I,F | IN_PROGRESS |
| T07-09 | Command Dispatcher — kontrollü gönderim | AC-T07-09 | T07-03/04 mod izinleri ayrı; açık onaylı modda her işlem için kullanıcı onayı, otomatik modda açık başlangıç ve sabit tur hedefi/ayar görüntüsü; manuel hazırlama ayrı. Yalnız doğrulanmış izinli mekanizma ile, tek hedef ve oturum/işlem yetkisi, tam komut önizlemesi, taze uygun durum; boş olmayan veya kullanıcı tarafından değiştirilen taslağa dokunulmaz; kullanıcının düzenlemesi, hedef değişimi, stop, limit/izin kaybı ve eski olayda yetki iptal. Tek gönderim girişimi; belirsiz teslimde otomatik tekrar yok. Desteklenmeyen/kararsız arayüzde pasif hata; hiçbir gizli API, erişim/limit aşımı, zorla fokus, otomatik yeni sohbet/model değişimi yok. Başarı yalnız T07-10 kanıtından sonra. İzinli yol yoksa canlı bölüm BLOCKED; fixture bağımsız. | S,U,I,F | IN_PROGRESS |
| T07-10 | Delivery Verification — teslim ve sayaç | AC-T07-10 | Hazırlama, gönderim girişimi, teslim doğrulaması, yanıt başlaması, tamamlanma ve tur hedefi ayrı durumlar. Kalıcı tekil işlem kaydı ve oturum/kimlik bağını kullan; yetki alınmış işlem için izinli açık teslim ve yeni tur tamamlanma kanıtı ikisi mevcutsa mevcut T06 sayacına tam bir kez yansır; kullanıcı mesajı, eski/tekrar/sırasız olay, yalnız tıklama/clipboard, yalnız süre veya yeni yanıtın aidiyeti belirsizse artış yok. Rezervasyon ve kayıt sırası kesinti senaryosunda doğrulanır; ack kaybı/çökme/yanıt başlamaması/timeout durumunda belirsizlik gösterilir, resend yok. T06 sınır ve stop testleri tekrar kullanılabilir, yeni bağlantı yarışları ayrıca doğrulanır. Gerçek kanıt yoksa canlı bölüm BLOCKED. | S,U,I,F | IN_PROGRESS |
| T07-11 | Smart Scheduler ve adil sohbet kuyruğu | AC-T07-11 | Mevcut continuation-lifecycle ve session-clock tek mantık kaynağı; kullanıcı gecikmesi asgari bekleme, kesin zaman garantisi değil. Olay güdümlü çalışma; gerekli tek merkezi son tarih/uyandırma, destekleniyorsa alarms en yakın anlamlı kontrol için, gerçek Edge çözünürlüğü ölçülür; alarm yalnız yeniden doğrulama, gönderim veya catch-up yetkisi değil. Aktif sohbetler bağımsız, adil sıra ve sınırlı eşzamanlı yerel hazırlama; bekleyen tek işlem/sohbet, panel kapalıyken ve worker suspend/restart sonrası eski yetki yok. 1 dk/1 sa/24 sa/72 sa sentetik boşluk, saat sapması, yoğun timer throttle, aynı anda hazır iki sohbet, stop ile sıra iptali, limitte duruş testleri. Boşta timer/polling yok; tarayıcıyı yapay canlı tutma yok. | S,U,I,F | IN_PROGRESS |
| T07-12 | Watchdog, ağ/çökme kurtarma ve circuit breaker | AC-T07-12 | Yalnız etkin oturumlar için ilerleme/bağlantı/izin/sekme ve işlem zaman aşımı durumu; ağ çevrimdışı, sekme donma/discard, belge değişimi, worker sonlanma, tarayıcı/OS restart ve bellek baskısı ayrı. Taze kimlik ve durumla sadece güvenli salt okunur yeniden değerlendirme; yeniden bağlantı kullanıcı onayı/önceki geçerli yetki kurallarını aşmaz, restart sonrası açık resume, belirsiz in-flight müdahale. Geçici yerel gözlem hatalarında sınırlı geri çekilme ve hata eşiğinde ilgili oturum durur; gerçek kullanım sınırında dur, otomatik retry veya limit denemesi yok. Tek sohbetin arızası diğer sağlıklı hedefleri gereksiz durdurmaz; global stop ve ortak depolama hatası istisna. Eşik/timeout gerekçesi, fixture ve gerçek kesinti örneği kaydedilir. | S,U,I,F | IN_PROGRESS |
| T07-13 | Resource Governor ve sınırlı tanılama | AC-T07-13 | Mevcut store/rozet/kalite ölçümlerini genişlet; olay filtreleme, aktif hedef sayısıyla orantılı izleme, gereksiz listener/timer ve kuyruk temizliği; bellek baskısı veya kapasite hatasında güvenli duraklatma, başka sekmeleri kapatma/odaklama yok. Sadece kullanıcı tarafından açılan veya hata anında sınırlı yerel teknik tanılama: sürüm, durum kodu, süre, sayısal sayaç ve anonim geçici işlem etiketi; sohbet içeriği, komut metni, gerçek başlık/URL/hesap/token, dış aktarım veya telemetri yok. Varsayılan ayrıntılı log kapalı; başlangıç sınırı 100 olay/64 KiB/24 saat (ilk ulaşılan sınır), temizleme ve açık kullanıcı dışa aktarımı; hata/izin yokluğu ana işlevi çökertmez. Boşta/aktif CPU, ek RAM, 1/2/10 sentetik hedef ve mevcut 100 checkpoint ölçümü T10 ile ortak; gerçek Edge ölçümü T12. Sayısal performans garantisi uydurulmaz. | S,U,I,F | IN_PROGRESS |

### T08 — Ana kontrol merkezi

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T08-01 | Sade tek ekran ve ilk kullanım | AC-T08-01 | Varsayılan sohbet, komut, devam sayısı ve kontrol görünür; boş liste açıklamalı; gelişmiş seçenek açılır; sihirbaz yok; UX işlem hedefleri izlenir; kapanış komutuna mevcut komut seçimi üzerinden erişilir; yeni iş akışı ekranı yok | I,F | IN_PROGRESS |
| T08-02 | Sohbet keşfi, arama ve sıralama | AC-T08-02 | Kapalı sekme görünmez, değişen başlık güncel; müdahale/aktif/duraklatılmış/favori/hazır/tamamlanmış önceliğinde tek satır/sohbet; kararlı eşitlik sırası; uzun başlık tam okunabilir; kimliği bilinmeyen sekme ayrı ve pasif gösterilir; aynı başlık eşit sohbet kimliği sayılmaz | I,F | IN_PROGRESS |
| T08-03 | Seçim ve toplu ayar | AC-T08-03 | Filtre ve seçimde gizli hedef riski yok; kopyalama alanı/hedefi görünür; toplu sonuç sohbet bazında başarılı/başarısız; seçili/toplu kontrol ve global durdurma erişilebilir; seçim filtresi değişince görünmeyen hedefler açıkça çıkarılır veya gösterilir; hata diğer sohbetin sonucunu ezmez | I,F | IN_PROGRESS |
| T08-04 | Hızlı erişim ve komut ayarları | AC-T08-04 | Tek işlemle hedef sekmeye geçiş; son kullanılan/favori komutlar, komut önizleme, oluşturucu ve sıfırlama; 50 üzeri geçerli sayı kabul; geçersiz değer açıklanır | I,F | IN_PROGRESS |
| T08-05 | Durum ve hata deneyimi | AC-T08-05 | Doğrulanmış sayaç, kalan süre, müdahale nedeni ve çözüm metni; bilinmeyen ayrı; hata okunabilir kalır; desteklenmeyen mod hazır gösterilmez; teknik detay isteğe bağlı; geçersiz giriş alanı ve hata çözümü ilişkili, normal başarı için popup yok; T07-06–13 koruma/uyku/izin/belirsizlik ve teslim durumları mevcut görünümde doğru, yeni ekran yok | I,F | IN_PROGRESS |
| T08-06 | Kurtarma ve görünüm sürekliliği | AC-T08-06 | Kayıtlı ayarla açık kullanıcı işlemiyle sürdürme/yeniden başlatma; önceki ilerleme doğru gösterilir; liste güncellenirken kaydırma ve odak gereksiz sıfırlanmaz | I,F | IN_PROGRESS |

### T09 — Yan panel, rozet, bildirim

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T09-01 | Edge yerel panel ve alternatif | AC-T09-01 | Tarayıcı yerel yan paneli kullanılır; ChatGPT DOM öğeleri örtülmez; destek yoksa ayrı sayfa/popup; dar ekranda kullanılabilir; ana durum aynı | I,F | IN_PROGRESS |
| T09-02 | Akıllı simge ve rozet | AC-T09-02 | Müdahale öncelikli, aktif/duraklatılmış sayısı tutarlı; panel kapalıyken doğru; gereksiz animasyon/yenileme yok; metin alternatifi | U,I,F | IN_PROGRESS |
| T09-03 | Bildirim politikası | AC-T09-03 | Normal devam, bekleme, kayıt sessiz; tamamlanma, müdahale, hata, doğrulanmış limit varsayılan bildirim; yinelenen aynı olay tek bildirim; kullanıcı ses/görsel tercihi geçerli; bildirim kapatılmışsa rozet ve kalıcı durum bilgisi kalır; bildirim izni yoksa uygulama çökmez; T07-06–13 gerçek müdahale ve güç/izin arızasında dedup; normal watchdog ve yeniden gözlem sessiz | U,I,F | IN_PROGRESS |
| T09-04 | Dil, tema, kompakt görünüm | AC-T09-04 | TR/EN tüm görünür metin ve hata durumlarında eksiksiz; sistem açık/koyu, kompakt ve yazı boyutu ayarı kalıcı; okunabilir kontrol ve tutarlı görünüm | I,F | IN_PROGRESS |
| T09-05 | Ekran ve erişilebilirlik | AC-T09-05 | Dar/geniş ekran, sistem ölçeği, DPI ve çoklu monitörde kırpılma/örtülme yok; odak, klavye ile normal gezinme, etiket, kontrast ve renk dışı durum göstergesi; ürün kısayolu yok; normal Tab/Shift+Tab gezinme erişilebilir; %100/%150/%200 ölçek senaryoları ve 320 CSS px panel görünümü, gerekirse desteklenen ayrı görünüm | I,F | IN_PROGRESS |

### T10 — Entegrasyon ve kalite

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T10-01 | Kapsam ve mimari denetimi | AC-T10-01 | NEG-01–12, OLP-POL-001–003 için kanıt; üretim bağımlılığı/izin envanteri; modül çevrimi ve yinelenen iş mantığı yok; kapsam dışı modül yok; R06 yeni modül ve izin gerekçesi, tab/power/alarms desteği, tek iş mantığı | S | IN_PROGRESS |
| T10-02 | Güvenlik ve gizlilik denetimi | AC-T10-02 | Dış kaynak/bozuk mesaj, veri içe aktarım, izin, içerik güvenliği ve kişisel veri saklama denetlenir; kritik/yüksek açık 0; sohbet mesajları ve token kaydedilmez; CSP, HTML metin güvenli gösterimi, JSON şema ve yerel yetki sınırı; sentetik veri dışında kişisel veri kanıt dosyasına alınmaz; R06 işlem yetkisi, taslak, tanılama sınırı ve koruma sahipliği, izinli mekanizma ve least privilege denetimi | S,U,I | IN_PROGRESS |
| T10-03 | Risk odaklı bütünleşik regresyon | AC-T10-03 | Geçerli görevler için iki sohbet, komut hazırlama, toplu işlem, kurtarma, güncelleme, durdurma ve belirsizlik senaryoları; engelli özellik PASS sayılmaz; R06 eşzamanlı sıra, suspend/restart, belirsiz teslim, koruma release, kullanıcı müdahalesi ve acil stop regresyonu | I | IN_PROGRESS |
| T10-04 | UX kabul ölçümü | AC-T10-04 | 7 işlem hedefi ve tek ana ekran, işlem başlangıç koşulu ve güvenlik onayı ayrı; ölçülmeyen saha kriteri açık; ekran/erişilebilirlik ve hatanın kalıcılığı kontrolü; işlem sayıları 1/1/1/1/2/3/3 ve tek ekran hedeflerine göre başlangıç senaryosu ile kaydedilir | I,F | IN_PROGRESS |
| T10-05 | Performans referansı ve optimizasyon | AC-T10-05 | Boşta/aktif CPU, ek RAM, ZIP baytı, ilk yükleme ve UI tepki ölçüm yöntemi, ortam ve referans kayıtlı; anlamlı darboğaz düzeltilir; ölçülmeyen kazanç yok; aynı Edge/OS ve eşdeğer senaryo, boşta ve aktif ayrı; tekrar ölçümü yalnız anlamlı fark veya değişiklikte; eski referans erişilemezse kendi RC tabanı ve neden kaydı; R06 1/2/10 etkin sentetik hedef ve mevcut 100 checkpoint, koruma açık/kapalı eşdeğer ortam, gerçek boşta/aktif kaynak ölçümü | S,I,F | IN_PROGRESS |

### T11 — Sürüm adayı ve paket

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T11-01 | RC kaynak sürümü ve regresyon | AC-T11-01 | Tek kaynak commit'i sabitlenir; gerekli tam offline/sentetik regresyon çalıştırılır, komut/ortam/sonuç kayıtlı; engelli saha kriteri ayrı; kritik/yüksek yerel yayın engeli yok; test kapsamı ve kaynak commit'i birlikte kaydedilir; yeniden kullanılabilir geçerli kanıt gereksiz tekrarlanmaz | S,U,I | OPEN |
| T11-02 | Paketleme ve içerik denetimi | AC-T11-02 | Deterministik ZIP, manifest kökte, tüm gerekli yollar mevcut, özel veri/test fixture/iş planı/gereksiz dosya yok; aynı kaynak ve yöntem aynı hash; gerçek ZIP SHA-256 doğrulanır; ZIP içeriği kaynak ağacı/izinli dağıtım listesi ile karşılaştırılır; hash gerçek dosyadan alınır | S,P | OPEN |
| T11-03 | Kurulum, geri dönüş ve teslim | AC-T11-03 | Edge yükleme, güncelleme, yedekleme ve kaldırma/geri dönüş açıklaması; site istisnasını kullanıcı ekler/kaldırır, sekme/güç koruma release ve desteklenmeyen API rehberi; RC ve nihai sürüm ayrımı; paket linki gerçek ve erişilebilir; artefakt yoksa BLOCKED; otomatik/onaylı engeli varsa yalnız açıkça eksik RC geliştirme paketi, nihai ürün olarak sunulmaz | S,P | OPEN |

### T12 — Saha kabulü ve nihai yayın

| İş kimliği | Yapılacak iş | Kabul kimliği | Kabul kriterleri (tümü zorunlu) | Kanıt | Durum |
|---|---|---|---|---|---|
| T12-01 | Gerçek Edge kurulum ve temel UX | AC-T12-01 | Kullanıcı RC kaynak/paket kimliği ile kurulum; normal/proje sohbetleri, iki sohbet, panel örtmeme, popup, rozet, dil/tema/ölçek ve işlem hedefleri kanıtlı | F | OPEN |
| T12-02 | Oturum, veri ve kontrol saha kabulü | AC-T12-02 | Kayıt/yeniden açılış, kopyalama, komut önizleme, ayrı sayaç, duraklat/durdur ve kurtarma; yalnız doğrulanmış olaylar; gerçek sınır zorla tetiklenmez; güvenlik sentetik kanıtı korunur; ağ/limit gibi canlı zorlanması gereksiz olaylar yerel kanıtla kabul edilir; gözlenen saha olayları ayrı kaydedilir | F | OPEN |
| T12-03 | Onaylı ve otomatik mod saha kapısı | AC-T12-03 | T07-08–12 yerel sözleşmesi, desteklenen izinli mekanizma kanıtı ve ayrı canlı sonuçları; gerçek tamamlanma/teslim/sayaç bağının ayrı doğrulanması; ikisi zorunlu; manuel alternatif veya eski sürüm bildirimi ikamesi değil; destek yoksa BLOCKED | F,S | OPEN |
| T12-04 | Son düzeltmeler ve yayın kararı | AC-T12-04 | Saha kusuru varsa etkilenen modül/test tekrar; değişen kaynak için yeni RC ZIP/hash ve etkilenen saha kabulü; tüm zorunlu AC PASS, kritik/yüksek açık 0, nihai ZIP doğrulanmış, yayın yetkisi var; aksi halde RELEASE_READY=false; 1.0.0 kaynak commit ve ZIP hash son kayıtla eşleşir; saha düzeltmesi sonrası yeni hash için paket kontrolü ve yalnız etkilenen saha kanıtı; onaylı kapsam değiştirilmeden engel kapatılmaz | S,P,F | OPEN |

| T12-05 | Uzun süreli Edge saha ve sekme/güç kabulü | AC-T12-05 | Kaynak/RC hash'i sabit, Edge/Windows sürümü ve sistem ayarları kayıtlı. En az iki gerçek ChatGPT sekmesi, normal/proje ve ayrı pencere senaryosu; 24 saatlik tek temsilî arka plan gözlemi (sürekli gönderim zorunlu değil, yalnız izinli kullanıcı etkinliği ve olağan kota içinde); monitör kapanması, küçültme, kullanıcı tarafından uygulanan site istisnası, native discard koruması/geri yükleme, opt-in system uyku koruması destekleniyorsa acquire/release, gerçek uyku/uyanma veya güvenli simülasyon ayrımı, tarayıcı/worker yeniden başlatma ve ağ kopma senaryoları. 0 yanlış hedef, 0 doğrulanmamış sayaç artışı, 0 mükerrer gönderim, 0 istenmeyen arming; başarısız/belirsiz durum açıkça görünür. 48–72 saat ek dayanıklılık hedefi isteğe bağlı gerçek gözlem; 72 saat sentetik süre gerçek saha yerine geçmez. Gerçek kullanım sınırı veya bellek baskısı zorla üretilmez; güvenli fixture kanıtı ayrı. Canlı mod uygunluk yoksa o bölüm BLOCKED; bağımsız tab/power/manuel saha yürütülebilir. Saha süresi veya ortam eksikse NOT_TESTED, PASS değil. | F | OPEN |

### Kanıt türü ve yürütme kuralları

Her alt görev için Txx-nn iş kimliği ve AC-Txx-nn kabul kimliği birbiriyle birebir eşleşir. Bir hücrede birden çok şart varsa tümü sağlanmalıdır. Kanıt türleri: S = kaynak/ belge/ statik inceleme, U = yerel birim veya sentetik test, I = bütünleşik yerel/arayüz testi, P = gerçek dağıtım paketi denetimi, F = gerçek Edge saha kabulü. Birden fazla tür belirtilmişse her biri gerekli; F içeren görevlerin yerel sonucu F beklenirken ayrı kaydedilir. F yalnız T12 saha oturumunda çalıştırılır, önceki paketlerin yerel çalışmalarını bekletmez.

Kanıt kaydı: AC kimliği, kaynak commit'i veya değişmez artifact SHA-256, ortam/komut veya inceleme yöntemi, beklenen ve gözlenen sonuç, tarih, durum, açık engel. Kullanıcı saha beyanı yalnız o sürüm ve senaryo için geçerlidir. Sentetik fixture, tarayıcı emülasyonu veya statik inceleme canlı ChatGPT kabulü yerine geçmez. Test yoksa NOT_TESTED; dış koşul sağlanamıyorsa BLOCKED; başarısız ise FAIL; kanıtlı bütün şartlar PASS. Yerel/ saha alt sonuçları ayrı tutulur.

Kanıtlar docs/acceptance/ altında küçük, kaynak sürümüne bağlı kayıt olarak tutulabilir; her kabul kimliğine ayrı dosya zorunlu değil. Ana plan durum tablosu tek kanonik ilerleme kaynağıdır. Aynı test birden fazla kriteri karşılayabilir; kanıtı yeniden kullan, aynı koşulda tekrar çalıştırma. Değişiklik sonrası yalnız etkilenen kriterlerin eski kanıtı geçersizleşir. T10 bütünleşik risk kapısı, T11 tam gerekli yerel regresyon ve T12 tek planlı saha kapısıdır; sahada sorun çıkarsa yalnız etkilenen alan yeniden kabul edilir. Test araçları geliştirme ortamında, üretim paketinin dışında kalır.

## 4. Modül sözleşmesi

Mantıksal sınırlar (dosya sayısı amaç değil):
- core/ continuation, sessions, scheduler, safety: iş mantığı; UI ve provider detaylarından bağımsız. R06 mevcut lifecycle/saat/oturum ve tek işlem/sayaç sözleşmesini genişletir; ayrı paralel motor yok.
- adapters/chatgpt: yalnız desteklenen sağlayıcı sınırı; Response Monitor, Command Dispatcher ve Delivery Verification mantıksal portları, izinli canlı mekanizma yoksa fixture/kapalı capability. Değişiklikler diğer modüllere doğrudan yayılmaz.
- prompts/ library, builder, validation: saf ve deterministik komut işlemleri; gönderim izni yönetmez.
- services/ storage, messaging, notification, badge, backup: platform erişimini kapsüller; Smart Tab Protection, opt-in power, ortak scheduler/queue ve watchdog/tanılama mevcut servislerle en küçük gerekli sınırda. Native izinler ihtiyaç kadar, feature detection ve release/restart sözleşmesi; UI'da doğrudan depolama yazımı veya iş mantığı tekrarı yok.
- ui/ dashboard, sidepanel, popup, ortak bileşenler: sunum ve açık kullanıcı eylemi; tek kaynak durum.
- tests/: modül testleri ve risk odaklı entegrasyon; docs/: gereksinim ve kanıt kayıtları.
- İletişim: belgeli veri/mesaj türleri, hata ve versiyon sözleşmesi; UI ve adapter core iç durumuna müdahale etmez. Bir değişiklik diğer modülleri hiç etkilemez garantisi yerine etki sınırı + regresyon kanıtı.

## 5. Ürün kabulü ve performans

İşlevsellik, güvenlik, veri kaybı, kapsam ve kullanılabilirlik zorunlu kabul kapılarıdır. Performans hedefleri (önceki taslak: boşta düşük CPU, ek RAM ve ZIP boyutunun düşük tutulması) önce gerçek ölçüm tanımı ve referansla belirlenir; %0 CPU, 10 MB RAM veya 250 KB gibi değerler ölçüm olmadan garanti edilmez. Hedefe ulaşılamıyorsa neden, ortam ve kullanıcı etkisi bildirilir; güvenlik veya işlev performans uğruna düşürülmez. Boşta/aktif CPU, uzantıya atfedilebilir RAM, ZIP baytı, yükleme ve arayüz tepki süresi ayrı ölçülür.

Nihai kabul: tüm zorunlu gereksinimler PASS; açık kritik/yüksek şiddetli yayın engeli yok; test kanıtı kaynak sürümüyle eşleşiyor; paket doğrulanmış; gerçek Edge saha kabulü var; kullanıcı yayın yetkisi vermiş. Kusursuzluk garantisi yerine doğrulanabilir kabul ve bilinen sınırlamalar.

## 6. Tur sonu kayıt biçimi

Her tur için kısa durum: Tur / PASS paket sayısı ve yüzdesi / commit veya dosya / gerçekten yapılan işler / test ve sonuç / açık engel / sonraki tur. Tamamlanmış iş aynı koşullarda tekrar açılmaz. Ayrıntılı kanıt depoda tutulur; kullanıcıya gereksiz uzun rapor verilmez. Kullanıcının "devam et" komutu ilk uygun açık paketten çalışmaya başlatır; arka planda çalışma varsayılmaz.

## 7. İlk kayıt

- PLAN-00: OLP-001 yazıldı. Üretim kaynakları ve testler henüz oluşturulmadı.
- T01–T12: 0/12 PASS, %0 uygulama paket ilerlemesi.
- Kapsam güncellemesi: 5.3.0 sabit 50 tur üst sınırı kaldırılacak; T03, T06 ve T08 kabulü güncellendi. Uygulama henüz yapılmadı.
- Kapsam güncellemesi: kullanıcı onaylı sade UX politikası ve ölçülebilir kabul hedefleri eklendi; T01 matrisine aktarılacak, T03/T04/T06/T08/T09 uygulama ve T10/T12 doğrulama kapsamı genişletildi. Paket sayısı değişmedi. Uygulama henüz yapılmadı.
- Kapsam güncellemesi: kullanıcı onaylı kapsam dışı özellikler NEG-01–NEG-12, Feature Gate ve mühendislik ilkeleri OLP-POL-001–003 olarak eklendi; T01/T10/T11 ve uygulama sözleşmesine bağlandı. Mevcut işlevler ve 12 paket korundu. Uygulama henüz yapılmadı.
- OLP-001-R04: 55 alt görev / 55 kabul kimliği; son dayanıklılık/UX önerileri ve beş plan incelemesi eklendi. Uygulama durumu 0/55 AC PASS, 0/12 paket PASS; üretim kodu ve ürün testi yok.
- OLP-001-R05: kullanıcıya ait kaynakların yeniden kullanım izni kaydedildi; repo erişimi, görünürlük ve 5.3.0 manifest sürümü doğrulandı. AC-T01-02 IN_PROGRESS (seçilecek parçaların köken incelemesi bekliyor). Uygulama 0/55 PASS, 0/12 PASS; üretim kodu yok.
- T01 tamamlandı (5/5); T02 ilk kaynak iskeleti ve ücretsiz CI eklendi. Ayrıntı: docs/acceptance/T01-T02-initial.md. T07-03/04 uygunluk engeli açık. Toplam 5/55 AC, 1/12 paket PASS. T02 Node/CI kanıtı bekliyor. RELEASE_READY=false.
- T02 CI kabulü: kaynak dc9e9298c8baa6a249aeb9da4b26fc68f598a4b7, standard ücretsiz Ubuntu runner Foundation CI #1, run 53177190168, completed/success. T02 4/4 PASS (sentetik/statik kapsam; gerçek Edge saha T12). Toplam 9/55 AC, 2/12 paket PASS. T07-03/04 canlı uygunluk engeli değişmedi. RELEASE_READY=false.
- T03: yerel veri şeması, seri yazıcı, kurtarma, geçiş, kopyalama ve JSON yedek modülleri ile yetkili mesajlaşma eklendi. CI kanıtı bekliyor; T03 IN_PROGRESS. RELEASE_READY=false.
- T03 kabulü: kaynak d2c0e26247a65c138655f6727d9c3691fcb8323d, Foundation CI #4 (run 53179239605, job 164678897411), 11/11 Node test PASS, fail 0, skip 0; önceki temel test grubunda 10 alt senaryo, T03 için 9 test grubu. İki hedefli düzeltme: alan sırasından bağımsız yazım doğrulaması ve belirsiz yazım/geçişte önceki ya da daha yeni geçerli şemanın korunması. T03 6/6 PASS (yerel hizmet/mesaj fixture kabulü; gerçek UI T08, gerçek Edge T12). 15/55 AC, 3/12 paket PASS. T07-03/04 blokajı sürüyor. RELEASE_READY=false.
- T04: TR/EN katalog, kişisel komut kütüphanesi, revizyonlu düzenleme/geri alma ve önizleme/hazırlama mesajları eklendi. CI kabulü bekliyor. RELEASE_READY=false.
- T04 kabulü: kaynak 5878a4852f960c244b4b1eb54d353130584c30b0, Foundation CI #5 (run 53180065399, job 164681524176), 16/16 Node test PASS, fail 0, skip 0; T04 beş test grubu. 10 çift dilli şablon, kişisel CRUD, favori/recent/varsayılan, açık kapanış seçimi, revizyonlu önizleme ve hazırlama. Yerel hizmet/mesaj kabulü, gerçek UI T08, aktif oturum metin görüntüsü T06. T04 4/4 PASS; 19/55 AC, 4/12 paket PASS. T07-03/04 blokajı değişmedi. RELEASE_READY=false.
- T05: deterministik oluşturucu, salt okunur ilke filtreleme, açık önizleme/hazırlama/kayıt sözleşmesi ve testler eklendi. CI kabulü bekliyor. RELEASE_READY=false.
- T05 kabulü: kaynak 8c4f92ac6f9fe94124e71bbac63917afeb49f0ff, Foundation CI #6 (run 53180715034, job 164683594022), 20/20 Node test PASS, fail 0, skip 0; 4 yeni test grubu, 126 görev/derinlik/rapor/dil kombinasyonu. Deterministik oluşturucu, salt okunur ilke filtreleme, tam önizleme ve açık onayla yerel hazırlama/kayıt. T05 3/3 PASS; 22/55 AC, 5/12 paket PASS. Gerçek oluşturucu arayüzü T08, aktif oturum T06, saha T12; T07-03/04 blokajı değişmedi. RELEASE_READY=false.
- T06: yerel oturum çekirdeği, sentetik zaman/kanıt, değişmez komut görüntüsü, güvenli durdurma/kurtarma ve testler eklendi. CI kabulü bekliyor. RELEASE_READY=false.
- T06 kabulü: kaynak 7d750e03a7c1ba1b04d3fc805d773ba42b6417bf, Foundation CI #8 (run 53181525272, job 164686121988), 29/29 Node test PASS, fail 0, skip 0; T06 9 yeni test grubu. Yerel durum makinesi, değişmez komut görüntüsü, sentetik rezervasyon/kanıt sayacı, çift işlem koruması, zaman sapması, kurtarma, acil durdurma. İnceleme düzeltmesi: başarısız durdurma kilidi başka başlangıçla kaldırılamaz; belirsiz oturum yalnız açık onayla terk edilir. T06 5/5 PASS (yerel çekirdek/fixture kapsamı), 27/55 AC, 6/12 paket PASS. T07-03/04 BLOCKED; üretimde canlı rezervasyon/kanıt kapalı. Gerçek UI T08, saha T12. RELEASE_READY=false.
- T07 yerel adaptör ve hedef hizmeti eklendi; T07-01/02/05 CI bekliyor; onaylı ve otomatik mod BLOCKED. RELEASE_READY=false.
- T07 yerel kabulü: kaynak e29c643551d13c9c4435a365d8144029b6bb8157, Foundation CI #10 (run 53182342022, job 164688713400), 36/36 Node test PASS, fail 0, skip 0; T07 7 yeni test grubu. Dar host izinli metadata, normal/proje sohbet kimliği fixture, hedef önizleme/yerel hazırlama/odaklama, ayar kopyalama ve hata sözleşmesi. Doğrudan hedef seçiminde kapanış/pending navigation takibi düzeltildi. T07-05 U/I PASS; T07-01 U/I PASS, F NOT_TESTED; T07-02 hazırlama/odak U/I fixture PASS, açık clipboard arayüzü T08 ve F T12 bekliyor. T07-03/04 BLOCKED. 28/55 AC PASS, 6/12 paket PASS. T07 yerel sözleşmesi T08 için hazır; nihai T07 kapısı açık. RELEASE_READY=false.
- T08 ana kontrol merkezi ve batch önizleme/başlatma bağlantısı eklendi. Yerel test ve saha kabulü bekliyor. RELEASE_READY=false.
- T08 yerel teslimat: kaynak b5a612d8f174cbe6a16e1aff1534a932678f4b36, Foundation CI #14 (run 53184008477, job 164693960106): Node 42/42 PASS, fail 0, skip 0; Chromium gerçek DOM + yerel servis fixture PASS. Ana kontrol merkezi, filtreli seçim, tam önizleme, revizyonlu kayıt, toplu kontrol, komut kütüphanesi/oluşturucu, yerel JSON yedek ve olay güdümlü yenileme geliştirildi. T08-01–06 IN_PROGRESS (yerel kanıt mevcut, F ve tam UX ölçümü bekliyor); T07-02 clipboard UI yerel fixture PASS, F bekliyor. T08 yerel teslimatı T09 için hazır. Tam kabul 28/55, paket 6/12; T07-03/04 BLOCKED. RELEASE_READY=false.
- T09 native panel, rozet/bildirim, yerel görünüm tercihleri ve dil altyapısı eklendi; CI bekleniyor. RELEASE_READY=false.
- T09 yerel teslimatı: kaynak afd7995d2a9252dbf5da25c37c295d1829fb2ada, Foundation CI #16 (run 53185214930, job 164697784585), Node 46/46 PASS, fail 0, skip 0; Chromium T08/T09 DOM integration PASS. Native side panel ve ayrı uzantı sayfası, olay güdümlü durum rozeti, kalıcı tekrar önleme ile yerel bildirim, TR/EN, tema, kompakt görünüm, yazı ölçeği ve 320/640 CSS px layout fixture. T09-01–05 IN_PROGRESS: yerel teslimat hazır, gerçek Edge/OS ve ayrıntılı erişilebilirlik/UX saha kabulü açık; 100/150/200 OS ölçeği ve çoklu monitör kanıtlanmadı. Görsel bildirim kapalıysa ses de kapalı; OS sessiz/sesli tercih parametresi doğrulandı, gerçek ses T12. T07-03/04 BLOCKED. Tam kabul 28/55, paket 6/12; RELEASE_READY=false.
- T10: kaynak denetimi, CSP/sender güçlendirme, acil stop yarışları, geçersiz ayar koruması, liste okuma optimizasyonu ve performans fixture eklendi. CI bekliyor. RELEASE_READY=false.
- T10 yerel kalite kapısı: kaynak 3464e3afda4a52ff0d180243fff718685b468069, Foundation CI #18 (run 53186131654, job 164700700616), Node 51/51 PASS, fail 0, skip 0; Chromium T08/T09/T10 DOM PASS; UX 1/1/1/1/2/3/3, tek ekran (fixture, native eylem sayımı ayrı); 100 kayıt/30 listede 30 okuma, önceki kod yolu 3030 okuma; 50.057 bayt deterministik test ZIP. T10-01/02/03 PASS (yerel, kapsamlı kaynak/manuel denetim ve hedefli CI; bağımsız Daybreak tarayıcısı bu ortamda kullanılamadı). T10-04/05 IN_PROGRESS, gerçek Edge/OS UX ve CPU/RAM/ilk yükleme/tepki ölçümü açık. Yerel bulgularda kritik/yüksek açık tespit edilmedi; mutlak güvenlik garantisi yok. T10 yerel kapısı T11 için hazır, tam kabul 31/55, paket 6/12. T07-03/04 BLOCKED. RELEASE_READY=false.
- Kullanıcı kararı: T11 öncesinde T07 yeniden ele alınır; 5.3.0 davranış referansı, uzun arka plan/uyku ve benzer kesinti senaryoları. T07-03/04 canlı uygunluk ve saha kabulü açık; bu karar tek başına PASS değildir. T07 yerel lifecycle düzeltmeleri ve saf tamamlanma/geri sayım guard'ı CI bekliyor. RELEASE_READY=false.
- T07 yaşam döngüsü yerel düzeltmeleri: kaynak a0cf259911c6e7f2ee29824259d075e2aaf9632e, Foundation CI #20 (run 53188011422, job 164706654438), Node 59/59 PASS, fail 0, skip 0; Chromium DOM regresyonu PASS. 5.3.0 referans timer/hydrate incelemesi, native frozen/discarded ve loading/pending güvenli duruşu, açık sürdürme, ayrı saf gözlem guard'ı ve 1 dk/1 saat/24 saat kesinti ile yavaş örnekleme, saat sapması, yanıt başlamama ve belirsiz işlem testleri. Gerçek kullanıcı hatasının nedeni ölçülmedi; guard canlı DOM/gönderime bağlı değil. T07-03/04 BLOCKED; 31/55 tam kabul, 6/12 paket. RELEASE_READY=false.
- OLP-001-R06: kullanıcı onaylı sekme/güç koruması, gözlem/gönderim/teslim, scheduler/queue, watchdog/kurtarma ve sınırlı kaynak/tanılama için T07-06–13; ortak uzun süre saha kabulü T12-05. T10-01/02/03 genişleyen kapsam nedeniyle yeniden IN_PROGRESS, önceki 51/59 test kanıtı tarihsel ve etkilenmeyen alanlarda yeniden kullanılabilir. Yeni üretim kodu/izin yok; yeni AC PASS yok. 28/64 kesin AC PASS, 6/12 paket PASS; T07-03/04 BLOCKED, RELEASE_READY=false.
- T07-06/07 native koruma ve isteğe bağlı power yerel uygulaması eklendi, CI ve F açık. T11 ertelendi; RELEASE_READY=false.
- T07-06/07 yerel teslimatı: kaynak a007e2a25b6fa1271f01785f7dad2ffd6a95529c, Foundation CI #22 (run 53190218127, job 164713620296), Node 65/65 PASS, fail 0, skip 0; Chromium DOM integration PASS. Etkin seçili hedefe native autoDiscardable sahipliği/readback ve geri yükleme, worker/browser epoch ayrımı, kullanıcı override, izin/kimlik ve durdurma güvenliği; isteğe bağlı power system, tek ortak istek ve release; TR/EN mevcut gelişmiş tercih ve durum. İzin kaybında doğrulanmamış sahiplik korumalı sayılmaz, opsiyonel API yeniden çözülür, ilgisiz tab olayları taranmaz. T07-06/07 S/U/I yerel PASS, F NOT_TESTED → IN_PROGRESS; gerçek Edge/Windows, discard/freeze, OS power ve 24 saat saha T12. 28/64 kesin AC PASS, 6/12 paket; T07-03/04 BLOCKED; T10 yeniden kabul açık; RELEASE_READY=false.
- T07-08/09/10: yerel metadata monitor, işlem rezervasyonu ve sıralı teslim/başlama/sabit tamamlanma kanıtı T06 tek yazıcı/sayaç ile bütünleştirildi. Üretim capability kapalı; CI bekliyor.
- T07-08/09/10 yerel teslimatı: kaynak 79ca1c0f7491440a394082adb13fafc32692160e, Foundation CI #24 (run 53191203530, job 164716752320), Node 73/73 PASS, fail 0, skip 0; Chromium DOM integration PASS. Tam şemalı metadata monitor, taze gözlem ve açık onay, sabit komut, kalıcı tekil rezervasyon, ayrı teslim/yanıt başlangıcı/sabit tamamlanma, T06 sayaç ve tur sınırı, stop/restart ve belirsiz kanıt koruması. İkinci incelemede olumsuz rezervasyon gözlemi eski kararı iptal eder; kayıp ACK/yanıt ve çelişkili tamamlanma müdahale gerektirir; 72 saat sentetik kesinti regresyonu. T07-08/09/10 IN_PROGRESS, yerel U/I PASS; izinli canlı adaptör ve F yok, T07-03/04 BLOCKED. Fixture üretim mesajlarına bağlanmadı, gerçek gönderim yapılmadı. 28/64 kesin AC PASS, 6/12 paket; RELEASE_READY=false.
- T07-11/12/13: tek yerel alarm, mevcut deadline ve proof watchdog, sohbet bazlı sıraya bırakma, başlık olay filtresi ve sınırlı yerel tanılama uygulandı; CI bekliyor.
- T07-11/12/13 yerel geliştirmesi: kaynak a95d25260beaf9caa22aaa61de6c3be7519283ad, Foundation CI #26 (run 53192256260, job 164720091913), Node 80/80 PASS, fail 0, skip 0; Chromium DOM, performans ve ZIP referansı PASS. Tek native yerel deadline alarmı, bekleyen kanıt watchdog, adil batch sıra bırakma, seçili stop ile bekleyen hedef iptali, başlık olaylarında uzlaştırma yok; browser offline güvenli duruş ve anonim yerel tanılama gerçek durum geçişine bağlı. 1/2/10 etkin yerel hedef ve 100 checkpoint ölçüldü. T07-11/12/13 IN_PROGRESS: yerel uygulanan yollar U/I PASS; canlı gözlem/işlem uyandırma, provider transient backoff/circuit breaker, gerçek bellek baskısı ve Edge/OS F açık. Tanılama 24 saat yaş sınırı erişimde kalıcı temizlenir, boşta temizleme timer yok. T07-03/04 BLOCKED; 28/64 kesin AC PASS, 6/12 paket PASS; RELEASE_READY=false.
- Sonraki: T07 kalan yerel güvenilirlik kusurları ve T10 R06 bütünleşik kalite kabulü; canlı uygunluk/Edge saha ayrı açık, T11 ertelendi.

## 8. Beş aşamalı plan incelemesi (2027-01-01)

Bu kayıt planın hazırlanması ve beş ardışık düzeltme geçişini belgeler; kaynak kodu denetimi veya ürün testi değildir. Başlangıç: önceki WORK_PLAN.md, commit 3ed6423533d891fdfe3bf363f087821095be2323. Her aşamada önceki taslak incelendi ve ilgili değişiklikler bir sonraki taslağa uygulandı.

| Geçiş | Değerlendirme ve yapılan düzeltme |
|---|---|
| 1 — Kapsam ve izlenebilirlik | Son öneriler (kurtarma, çift işlem, sıralama, geri alma, güncelleme, bildirim, DPI) ayrı kabul şartına bağlandı; kapanış komutu mevcut komut seçimine yerleştirildi; önceki 12 paket ve kapsam dışı politikalar korundu. |
| 2 — Mimari, bağımlılık ve sözleşmeler | T06 komut kütüphanesine bağımlı yapıldı; T07 sözleşme çıkışı ile saha kabulü ayrıldı; sohbet/sekme kimliği, veri sahibi, aktif komut görüntüsü ve mesaj yetkisi netleştirildi; bağımlılık grafiği ileri referans/döngü içermiyor. |
| 3 — Hata senaryoları, veri ve UX | Yarım geçiş/geri dönüş, bozuk yedek, saat değişimi, belirsiz işlem, gecikmiş olay, filtreli hedef, bildirim izni, ölçek ve erişilebilirlik kabul şartları eklendi; kullanıcı kontrolü ve mahremiyet ayrı denetim oldu. |
| 4 — Ölçülebilir kabul ve test ekonomisi | Her işe AC kimliği, kanıt türü, kaynak/artefakt kimliği, beklenen-gözlenen sonuç ve durum zorunlu kılındı; yerel ve saha kanıtları ayrıldı; işlem sayısı ve performans ölçümü netleştirildi; gereksiz tekrar testleri engellendi. |
| 5 — Yürütülebilirlik ve yayın kapısı | T07 canlı kabulü ile T12 önkoşulu arasındaki potansiyel döngü kaldırıldı; yerel hazır/engelli ayrımı, RC ile nihai ZIP ve değişen kaynak sonrası hedefli kabul tanımlandı. Yapısal kontrol: 12 paket, 55 benzersiz görev ve kabul kimliği, 12 NEG grubu, 3 politika; tüm görevler OPEN. |

Kalan gerçek önkoşullar: 5.3.0 yeniden kullanılacak parçaların köken/üçüncü taraf lisans kontrolü (kullanıcının kendi koduna izni kayıtlı), desteklenen otomatik ve Onaylı mekanizmanın doğrulanması, mevcut geliştirme/artefakt araçlarının kontrolü, son kullanıcı Edge saha erişimi ve nihai yayın yetkisi. Bunlar başarı olarak işaretlenmemiştir. Plan gözden geçirme sonucu yeni ürün modülü veya geliştirme paketi eklenmedi.

## 8A. R06 — Üç aşamalı plan denetimi (2027-01-01)

| Tur | İnceleme ve uygulanan düzeltme |
|---|---|
| 1 — Kapsam, kimlik, Feature Gate | Onaylı öneriler mevcut T07 altında sekiz görev ve ortak T12-05 altında bir saha görevi; 12 paket korunur. 5.3.0 arka plan hata bildirimi kesin kök neden olarak yazılmadı. Eski aktif-üstte sıralama ifadesi onaylı müdahale önceliğiyle düzeltildi. Tab discard ve freeze ayrıldı; opt-in system güç, dış kaynak/telemetri yasağı ve sınırlı tanılama netleştirildi. |
| 2 — Bağımlılık, uygulanabilirlik ve güvenli sınırlar | Gözlem/gönderim/teslim ayrı kabul; yerel fixture ve canlı mekanizma ayrı. Native API özellik tespiti, alarm hassasiyetinin garantisizliği, koruma sahipliği/release ve eski olayların iptali. T11 yerel kapısı, T12 bağımsız saha ve canlı uygunluk koşulu ayrı; döngü yok. T08/T09/T10/T11/T12 ilgili satırları bağlandı. 24 saat gerçek saha, 48–72 saat isteğe bağlı ek saha, 72 saat sentetik ayrı; limit zorlanmaz. |
| 3 — Kanıt, durum ve ölçüm | 64 benzersiz görev/AC eşleşmesi; 12 paket; paket toplamları ve PASS satırları hesaplandı. Eski 59 test yeni işlevlerin kanıtı sayılmadı; T10-01/02/03 etkilenen kapsam için yeniden açıldı, diğer önceki PASS korunur. 28/64 AC, 6/12 paket; T07-03/04 BLOCKED. Plan revizyonu kod veya saha testi değildir. |

## 9. Referanslar

- Microsoft Edge yerel yan panel: https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/sidebar
- OpenAI kullanım koşulları: https://platform.openai.com/terms-of-use
- 5.3.0 kaynak commit ve manifest kimliği R05'te doğrulandı; T01 kaynak envanterini ve seçilecek parçaların kökenini tamamlar. Özel veri veya yetkisiz kaynak bu açık depoya kopyalanmayacak.

- Chrome Tabs API (autoDiscardable, frozen ve discarded ayrı): https://developer.chrome.com/docs/extensions/reference/api/tabs/
- Microsoft Edge uyku sekmeleri ve kullanıcı site istisnası: https://support.microsoft.com/en-us/edge/learn-about-performance-features-in-microsoft-edge
- Chrome Power API (system / display / release): https://developer.chrome.com/docs/extensions/reference/api/power
- Chrome Alarms API (uykuda cihazı uyandırmaz, gecikme olabilir; sürüm ve gerçek Edge desteği kontrol edilir): https://developer.chrome.com/docs/extensions/reference/api/alarms/
- Microsoft Edge desteklenen uzantı API'leri: https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support
