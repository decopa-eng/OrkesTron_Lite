# FIELD-RC5-02 — Sonraki aday hedefli kabul protokolü

Durum: **PLANNED — NOT_TESTED**. Sabit aday `210fdb670af50c53b433b5f3144c031132c0ea0b`, [Foundation CI 53282483190](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53282483190) SUCCESS (214/214). Doğrulanmış iç ZIP SHA-256 `740a01a92fd85206beafadaedde3acb1f665ed6110f020cfb4342cbf4a333437`; RC.6 paketleme 53282976160 SUCCESS; [artifact](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53282976160/artifacts/18459518950) gerçek byte/hash/CRC doğrulandı. Saha NOT_TESTED. RC.5 tarihi dağıtım korunur.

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
