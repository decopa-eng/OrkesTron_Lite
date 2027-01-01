# OrkesTron Lite — Kanonik iş planı (OLP-001)

Tarih: 2027-01-01  
Ürün hedefi: 1.0.0 · Microsoft Edge / Manifest V3 · yalnız ChatGPT  
Durum: **PLAN ONAY BEKLİYOR** · Uygulama turları 0/12 · RELEASE_READY=false  
Başlangıç: T01. Bu dosya güncel çalışma durumu ve kabul kayıtları için tek ana referanstır.

## 1. Değişmez ürün kapsamı

- OrkesTron 5.3.0 referans tabanı. Kullanıcı kendi ortamında otomatik devamın sorunsuz çalıştığını bildirmiştir; bu geçmiş ve kullanıcı kaynaklı saha kanıtıdır, Lite kabulü değildir. Eski motorun davranışı ve gerekli güvenlik kontrolleri referans olarak korunur; izinli ve desteklenen mekanizma doğrulanmadan canlı otomasyon yayınlanmaz.
- Yalnız ChatGPT (normal ve proje içi sohbetler, çoklu sekme). Gemini ve diğer sağlayıcılar, ajan/Manager, görev panosu, proje hafızası, API motoru, Python, bulut, telemetri, harici çalışma zamanı bağımlılıkları, klavye kısayolları, puanlama/istatistik ve görünür sürüm yönetimi kapsam dışı.
- Oturum başlatma, duraklatma, durdurma, açık kullanıcı onayı, zamanlayıcı, kullanıcı tarafından belirlenen devam sayısı (5.3.0'daki sabit 50 tur üst sınırı kaldırılacak), bağımsız ayarlar, toplu kontroller, sesli bildirim, global acil durdurma, anlaşılır durum ve hata bildirimi; manuel/Onaylı ve Otomatik devam ayrı kabul edilir. Belirsizlik, kullanım sınırı, bağlantı kaybı veya kimlik değişiminde güvenli duruş. Yeni başlangıçta kendiliğinden gönderim yok. Mevcut güvenlik mekanizmaları gevşetilmez; erişim sınırları aşılmaz, gizli arayüz veya programatik içerik çıkarımı yok. Kullanıcı kontrollü yerel komut hazırlama/clipboard ve açık manuel teslim alternatifi korunur.
- Profesyonel komut kütüphanesi (OP-01 ULTIMATE, OP-02 DEVELOPMENT, OP-03 AUDIT, OP-04 DEBUG, OP-05 PERFORMANCE, OP-06 RELEASE, OP-07 EXECUTION, OP-08 FINAL CHECK, OP-09 TURBO, OP-10 RESEARCH); kişisel komutlar, favori, varsayılan, sohbet bazlı seçim, düzenleme, ek talimat, dinamik oluşturucu, arka planda katmanlı deterministik birleştirme, tamlık/uzunluk kontrolü, yerel kaydetme, JSON yedekleme. Denetim ve araştırma gibi profiller kullanıcı yetkisini genişletmez; komutlar performans garantisi değildir. TR ana dil, EN hazır komut karşılıkları.
- Tek ana kontrol merkezi, Edge'in yerel yan paneli (sayfayı örtmeden), akıllı araç çubuğu simgesi/rozet, gerektiğinde popup veya ayrı kontrol sayfası. Yan panel desteği yoksa örtmeyen alternatif; web sayfasına örtücü panel eklenmez. Varsayılan sade görünüm, isteğe bağlı dinamik oluşturucu. Komut hazırlama ve gönderme izni birbirinden ayrı.
- Modülerlik: sorumluluklar, veri sözleşmeleri ve test sınırları ayrı; değişiklik etkisi mümkün olan en dar kapsamda tutulur. Aşırı parçalama ve gereksiz soyutlama yok. Vanilla JS/CSS/HTML; üretimde harici bağımlılık yok. Test araçları yalnız geliştirme zamanında olabilir.
- Depo şu an herkese açık. Özel ana depo kaynaklarının veya varlıklarının açık depoya aktarım yetkisi/lisansı T01'de teyit edilir; doğrulanmazsa özel kaynak yayımlanmaz ve kullanıcı kontrollü bağımsız bileşenlere öncelik verilir. Kişisel sohbet metni, kimlik, token, anahtar veya gerçek yedek depoya konmaz. Ana OrkesTron deposuna yazılmaz.

### Devam sayısı politikası (OLP-001 kapsam güncellemesi)

Eski 50 tur üst sınırı ürün gereksinimi değildir. Kullanıcı 50'nin üzerinde de pozitif, sonlu bir tam sayı seçebilir; geçerli sayılar sessizce 50'ye kırpılmaz. Varsayılan değer 20 olarak korunabilir; sınır alanı kolayca düzenlenebilir. Sıfır, negatif, kesir, sonlu olmayan veya güvenli sayısal temsil sınırını aşan değerler açıklayıcı hata ile reddedilir. Sayaç ve kullanıcı tarafından belirlenen durma koşulu korunur. Bu değişiklik ChatGPT kullanım sınırlarını, izinleri, güvenlik duruşlarını, açık kullanıcı onayını veya desteklenen entegrasyon gereksinimini değiştirmez.

### Kullanım deneyimi politikası (onaylı UX kapsamı)

P0 — zorunlu günlük kullanım:
- Tek ana kontrol merkezi: açık ChatGPT sekmelerinin listesi, sohbet arama, seçim ve toplu kontrol; aktif sohbetler üstte, diğerleri kararlı sıralamada. İlgili sekmeye tek işlemle geçiş. Seçili sohbetler açıkça gösterilir; filtreli/gizli seçimler yanlış toplu işlem oluşturmaz. Tümünü durdur her zaman görünür ve tek işlem.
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

İşlem sayısı tanımlı başlangıç durumundan sayılır; özel metin yazma, isteğe bağlı düzenleme ve gerekli güvenlik onayı ayrı ölçülür. Bu hedefler henüz ölçülmüş sonuç değildir. Yalnız desteklenen işlemler için geçerlidir; kullanıcı kontrolü ve açık onay azaltılmaz. UX kabul kimlikleri T01 matrisine eklenir, T10'da arayüz senaryolarıyla ve T12'de gerçek Edge ortamında doğrulanır.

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

NEG-01–NEG-12 T01 kabul matrisinde izlenir. İlgili paketlerin kapsam incelemesinde uygulanır; T10'da tek toplu kapsam denetimi ve T11'de paket içeriği kontrolü yapılır. T12 yalnız gerçek saha gerektiren davranışları doğrular. Feature Gate için ayrı UI, puanlama sistemi veya çalışma zamanı modülü oluşturulmaz; bu bir geliştirme politikasıdır.

## 2. Uygulama sözleşmesi

Her tur bir kapsam paketi; 12 paket öngörülür, süre veya tek konuşmada bitirme garantisi değildir. Bir paketin tamamlanması birden fazla konuşma turu gerektirebilir; gerekirse bölünür ve neden kaydedilir. Her yeni tur başında HEAD, WORK_PLAN.md ve önceki kanıtlar okunur. Mevcut geçerli sonucu tekrar üretmek yerine yeni değişiklik ve risk esas alınır. Çözülebilen kusurlar aynı turda giderilir; kaynak/araç/izin/saha engeli gerçek durumuyla kaydedilir, kanıt üretilmiş gibi gösterilmez.

Durumlar: OPEN / IN_PROGRESS / BLOCKED / PASS. PASS yalnız teslimat mevcut, kabul kriterleri karşılanmış ve kanıt okunabiliyorsa verilir. BLOCKED, PASS değildir. Bağımsız işler engellenmiş bağımlılığa dokunmadan ilerleyebilir. Zorunlu kapı atlanmaz; kapsam değişikliği OLP-POL-002 Feature Gate ve kullanıcı onayıyla revize edilir. Uygulama turu yüzdesi = PASS paket sayısı / 12; bu efor, kalite veya yayın hazır olma yüzdesi değildir. Ürün gereksinimleri ayrıca kabul matrisiyle takip edilir.

Her paket için: önce hedef/sınır, ardından minimal ama eksiksiz uygulama, kaynak incelemesi, gerekli regresyon, düzeltme, etkilenen doğrulamanın tekrarı, commit/readback, durum ve sonraki adım. Gereksiz tekrar testleri, salt kozmetik revizyon ve ölçümsüz optimizasyon yok. Üretim dosyalarıyla ilgili her değişiklik izlenebilir commit'te olmalı; eşzamanlı başka değişiklik varsa ezilmez. Tam yerel test yalnız entegrasyon/RC kapılarında veya risk gerektirirse. Gerçek cihaz ve Edge saha kabulü en sonda; kullanıcıdan aynı geçerli kanıt tekrar istenmez. Test aracına erişim yoksa NOT TESTED/BLOCKED olarak kaydedilir. CI, ücretli hizmet veya yeni bağımlılık kullanıcıya dayatılmaz.

## 3. Paketler

| Tur | Durum | Önkoşul | Teslimat | Zorunlu kabul |
|---|---|---|---|---|
| T01 | OPEN | Plan onayı | Sabit 5.3.0 referans envanteri, yeniden kullanım/yayın yetkisi, ürün gereksinim matrisi ve kapsam dışı liste; uygun mekanizma kararı | Referans kimliği ve mevcut çalışma kanıtı ayrılmış; özel kaynaklar açık depoya izinsiz taşınmamış; otomatik devam için izinli/desteklenen yolun kanıtı veya açık blokaj kaydı; her gereksinim benzersiz kabul kimliğine bağlı; NEG-01–NEG-12 ve OLP-POL-001–003 izlenebilir |
| T02 | OPEN | T01 mimari girdileri | MV3 iskeleti, modül sınırları, tek yönlü bağımlılıklar, mesaj/veri sözleşmeleri, test altyapısı | Manifest/başvuru yolları geçerli; üretim bağımlılığı yok; ChatGPT dışı host yok; modül döngüsü yok; yetki gerekçeleri belgeli; iskelet yüklenebilirlik kontrolü mevcut ortamda doğrulanmış |
| T03 | OPEN | T02 | Yerel depolama, tipli varsayılanlar, otomatik ayar kaydı, sohbet bazlı ayarlar ve ayar kopyalama, son oturum kaydı, UI tercihleri, sınırlı JSON yedek/geri yükleme | Geçerli/geçersiz veri, çakışma, bozuk içe aktarma, sürüm uyumu ve iki sohbet izolasyonu; 49/50/51 ve daha yüksek geçerli devam sayıları kaydetme/yükleme, geçersiz değer reddi; hatada veri korunur; yeniden açılışta geçerli ayar/sayaç/tercih kalıcılığı; hedefli ayar kopyalama kimlik, sayaç, aktif durum ve gönderim iznini taşımaz; geri yükleme yeni gönderim başlatmaz |
| T04 | OPEN | T03 | 10 profesyonel komut, TR/EN, kişisel komutlar, favoriler, son kullanılan komutlar, varsayılan, düzenleme, sohbet bazlı seçme | Hazır/kişisel komut ayrımı; Unicode, boş ve sınır uzunlukları; sessiz kesme yok; kullanıcı verisi ezilmez; son kullanılan ve favori komutlar doğru ve yerel olarak saklanır; önizlenen ve hazırlanan içerik eşit |
| T05 | OPEN | T04 | Dinamik komut oluşturucu: iş türü, derinlik, seçilebilir ilkeler, rapor biçimi, ek talimat, önizleme | Deterministik çıktı, gereksiz tekrar azaltma, salt okunur görevlerde yetki çelişkisi önleme, sınır kontrolü; seçili/aktif oturum komutu habersiz değişmez; temel kullanım için oluşturucu zorunlu değil |
| T06 | OPEN | T02, T03 | Modüler oturum durum makinesi, zamanlayıcı, sayaç, güvenlik ve ortak işlem sözleşmesi | Sentetik zaman/oturum testleri; iki sohbet bağımsız; durdurma, duraklatma, yeniden başlatma, kullanıcı tarafından belirlenen tur sınırı (49/50/51 ve daha yüksek değerler sentetik olarak; sayaç taşması veya sessiz kırpma yok), kimlik/bağlantı değişimi, belirsiz sonuçta güvenli duruş; doğrulanmış sayaç ve durumun saklanması, yeniden açılışta açık kullanıcı eylemi gerekliliği, toplu/acil durdurmanın güvenli davranışı; hiçbir canlı gönderim veya koruma gevşetme yok |
| T07 | OPEN | T06, T01 mekanizma kararı | ChatGPT adaptör sınırı ve desteklenen kullanıcı kontrollü devam akışı; izinli yol bulunmuşsa ilgili entegrasyon, aksi halde otomatik yol BLOCKED | Normal/proje sohbeti ayrımı, doğru hedef, açık onay ve geri bildirim; manuel kopyalama/hedef geçişi; sentetik entegrasyon; yetki/limit atlatma yok; Onaylı ve Otomatik için ayrı sonuç ve açık blokajlar. Tam otomatik akış desteklenmiyorsa otomatik ürün kriteri kapanmaz |
| T08 | OPEN | T03–T06; T07'nin mevcut sözleşmesi | Sade ana kontrol merkezi, sohbet keşfi/arama/sıralama/favori, tek işlemle sekmeye geçiş, durum/sayaç/kalan bekleme, seçili ve toplu kontroller/ayar kopyalama, hazır ve son kullanılan komutlar, isteğe bağlı oluşturucu, katlanabilir gelişmiş ayarlar | Yeni kullanıcı en fazla üç temel işlemle hazır komutu seçip kullanıcı kontrollü oturum başlatabilir; tekrar kullanımda kayıtlı ayarlarla tek açık işlem; 50 üzeri geçerli devam sayısı girilebilir, önizleme ve sayaç tutarlı; bozuk/eksik ayar anlaşılır; P0/P1 UX senaryoları ve işlem hedefleri karşılanır; seçim ve kopyalama hedefleri açık, gizli seçim riski yok; durum ve hata açıklaması doğrulanabilir; devre dışı modlar hazır gösterilmez; gerçek desteklenmeyen işlem uygulanmaz |
| T09 | OPEN | T08 | Edge yerel yan panel, popup, araç çubuğu rozeti, yerel bildirim; ortak UI bileşenleri, kompakt görünüm, yazı boyutu, sistem teması ve TR/EN arayüz | ChatGPT içeriği örtülmez; dar ekranda güvenli alternatif; panel/ana merkez aynı durum sözleşmesini kullanır; hata öncelikli rozet, kapalı panelde durum tutarlılığı; renk dışında metin göstergesi; dil/tema/yazı boyutu kalıcılığı, dar ekran ve ortak kontroller, yalnız anlamlı bildirimler |
| T10 | OPEN | T02–T09'un uygulanmış kısımları | Entegrasyon, güvenlik ve kullanılabilirlik denetimi; kaynak ölçüm altyapısı ve anlamlı optimizasyonlar | NEG-01–NEG-12 toplu kapsam denetimi ve OLP-POL-001–003 uyumu; minimum izin, veri koruma, sentetik uçtan uca, erişilebilirlik, ortak veri sözleşmeleri; UX işlem hedefleri ve veri kalıcılığı, toplu seçim güvenliği, durum/uyarı doğruluğu ve dar ekran senaryoları; ölçülmemiş kazanç yok; açık P0/P1 ayrı kaydedilir |
| T11 | OPEN | T10 | Sürüm adayı, gerekli tam offline/sentetik regresyon, bağımlılık envanteri, deterministik ZIP, kurulum ve geri dönüş talimatı | Paket kaynak commit'iyle eşleşir; manifest kökte, eksik dosya/özel veri veya kapsam dışı çalışma zamanı bileşeni yok; ZIP bütünlüğü ve SHA-256 doğrulanır; test sonuçları gerçek kaynak kimliğine bağlı. Araç/binary aktarım yoksa ZIP doğrulanmış sayılmaz; eksik saha varken RC olarak kalır |
| T12 | OPEN | T11, T07 zorunlu kabulü | Tek planlı gerçek Edge saha oturumu, geri bildirim ve gerekiyorsa hedefli düzeltme; 1.0.0 nihai kabul | Kullanıcının normal/proje sohbetleri ve çoklu sekmede örtmeyen panel, komut seçimi, ayar/sayaç kalıcılığı, arama/sıralama, toplu ayar ve kontrol, tek işlem hedefleri, dar ekran, tema/dil ve rozet kabulü; izinli Onaylı/Otomatik modların ayrı canlı kanıtı; kritik açık kusur yok; gereken hedefli regresyon ve nihai ZIP doğrulaması; BUILD/RELEASE_READY yalnız bütün zorunlu kriterler PASS ve yayın yetkisi varsa true |

T01 önkoşulu onaydır; burada yalnız plan yazılmıştır. T07 otomatik devam blokajı diğer modülleri engellemez, ancak T12 yayın kabulünü engeller. 1.0.0 kapsamını manuel moda düşürmek kullanıcı onayı olmadan yapılmaz. T12 için yerel kullanıcı Edge erişimi gerekecektir; bu ortamdan gerçek kullanıcı profilinin test edildiği iddia edilmez.

## 4. Modül sözleşmesi

Mantıksal sınırlar (dosya sayısı amaç değil):
- core/ continuation, sessions, scheduler, safety: iş mantığı; UI ve provider detaylarından bağımsız.
- adapters/chatgpt: yalnız desteklenen sağlayıcı sınırı; değişiklikler diğer modüllere doğrudan yayılmaz.
- prompts/ library, builder, validation: saf ve deterministik komut işlemleri; gönderim izni yönetmez.
- services/ storage, messaging, notification, badge, backup: platform erişimini kapsüller; UI'da doğrudan depolama yazımı veya iş mantığı tekrarı yok.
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
- Sonraki: T01 (plan onayıyla). RELEASE_READY=false.

## 8. Referanslar

- Microsoft Edge yerel yan panel: https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/sidebar
- OpenAI kullanım koşulları: https://platform.openai.com/terms-of-use
- 5.3.0 kaynak kimliği ve yayın yetkisi T01'de kaynak depodan doğrulanacak; özel veri veya yetkisiz kaynak bu açık depoya kopyalanmayacak.
