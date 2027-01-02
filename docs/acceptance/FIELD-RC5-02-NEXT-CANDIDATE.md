# FIELD-RC5-02 — Sonraki aday hedefli kabul protokolü

Durum: **PLANNED — NOT_TESTED**. Kaynak aday `94eecdf14ba29cf3b240f1bd6c4c1b0ac148331c`, [Foundation CI 53281305521](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53281305521). CI iptal edildi; [AUD-CI-01](../audit/AUD-CI-01.md) düzeltmesi sonrası yeni sabit aday ve başarılı CI gereklidir. RC.6 henüz paketlenmedi. Sabit teslim kaynak ve hash, başarılı CI ardından ayrı kabul kaydına yazılacak. RC.5 tarihi dağıtım korunur.

Bu protokol D01/D03/UI-F01 kapsamındaki bildirilen hataya odaklanır; diğer saha kriterlerini kapatmaz. Manuel mod, deneysel tercihler kapalı; hassas olmayan test sohbeti. Mevcut kayıtları silme veya elle değiştirme yok. Kullanıcının mevcut oturumunun teknik nedeni bilinmiyor.

| ID | İşlem | Beklenen |
|---|---|---|
| R01 | Tek proje sohbetinde manuel oturum başlat; mevcut sayaç ve komut anlık görüntüsünü gözlemle. Aynı sekmeyi normal biçimde yenile. | Yükleme gözlenirse PAUSED / RESTART_REQUIRES_USER; hedef loading iken yetkili değil. Tam yükleme sonrasında kendiliğinden READY olmaz. |
| R02 | Yükleme bitince listeyi yenile; doğrulanmış aynı sohbeti seç ve Sürdür. | Açık kullanıcı işlemi ve aynı kimlik/kapsam doğrulamasıyla READY. Aynı oturum, sayaç ve komut korunur. Hiç gönderim yok. |
| R03 | Başka sohbet/proje, kapanma veya gerçek bağlantı kaybı. | Geçerli başka doğrulanmış görünüm yoksa güvenli müdahale veya mevcut güvenli duruş; farklı hedefte sürdürme reddedilir. Yalnız normal tarayıcı işlemleri. |
| R04 | RC.5'ten kalmış müdahale kaydını aç; önceki sonucu incele. | Neden listede ve detayda görünür; yenileme kaydı açmaz. Kullanıcı açıkça terk etmeyi seçerse STOPPED; o işlemden sonra yeni başlatma ayrı ve bilinçli karardır. Sayacı korumak gereken eski oturumu terk etmeden önce sonucu değerlendir. |
| R05 | TR/EN, 400px popup ve ayrı sayfa/yan panelde R01–R04 durumlarını gözlemle. | Gerekçe okunabilir, gerekli düğmeler erişilebilir, global stop çalışır, yatay taşma yok. |

Belirsiz teslim, yanlış kapsam, kota/izin kaybı ve güvenli durdurma kuralları gevşetilmez. Belirsiz teslim sentetik offline regresyonlarla sınanır; gerçek sağlayıcı üzerinde zorlanmaz. R01'de tarayıcı yüklemeyi gözlemleyemeyecek kadar hızlı tamamladıysa bu senaryo NOT_TESTED olarak kalır, yapay sayfa müdahalesi yok.

Sonuç: source SHA, ZIP SHA-256, Edge/Windows, dil/DPI, R01–R05 PASS/FAIL/NOT_TESTED, gözlenen teknik reason, sayaç ve manuel kullanıcı işlemi. Sohbet içeriği, gerçek başlık veya kimlik paylaşımı gerekli değil. Sonunda tümünü durdur ve korumanın bırakıldığını kontrol et.

RELEASE_READY=false.
