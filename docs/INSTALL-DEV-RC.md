# OrkesTron Lite 0.0.1-dev-rc.1 — Kurulum ve geri dönüş

**Geliştirme paketi; nihai ürün değil.** Kaynak: `a139cb9c8bb914001f5d684843e90d747c1bb574`, manifest 0.0.1. Mevcut normal/proje sohbeti keşfi, manuel hazırlama, yerel oturum/kütüphane, kullanıcı kontrollü sohbet devri, native sekme koruması ve isteğe bağlı sistem uyku koruması mevcut. Onaylı tarayıcı gönderimi **deneysel**; gerçek Edge/ChatGPT saha ve uygunluk teyidi yok. Otomatik devam, otomatik sohbet devri ve canlı otomatik limit/tur/süre tetikleri kapalı. Kullanım sınırı zorlanmaz; deneysel canlı işlev yalnız uygunluk teyidinden sonra denenir. Yazılı izin teyidi görülmedi.

## Kurulum

1. Önce mevcut 5.3.0 ve ayarlarını yedekle. Ayrı test profili önerilir; aynı profilde iki uzantıyı aynı anda çalıştırma. Eski sürümü kaldırman gerekmez.
2. [GitHub Actions geliştirme artefaktını indir](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53217515944/artifacts/18432038479) (GitHub hesabıyla giriş gerekebilir; 2027-04-01 23:38:47 UTC son kullanma). Doğrudan iç ZIP sana teslim edildiyse dış ZIP adımını atla. Dış ZIP'i aç: içindeki `OrkesTron-Lite-0.0.1-dev-rc.1.zip`, `SHA256SUMS.txt` ve `BUILD.json` dosyalarını çıkar. Yalnız iç ZIP uzantı paketidir. Artefakt saklama süresi 90 gün olarak istenir; gerçek son kullanma tarihi Actions kaydında görünür.
3. PowerShell'de iç ZIP'in bulunduğu dizinde `Get-FileHash -Algorithm SHA256 .\OrkesTron-Lite-0.0.1-dev-rc.1.zip` çalıştır. Beklenen iç paket SHA-256: `30169427e2d341ef9bc355b25ff2c2425bc9e435e83bc836bb028dc69978b956`. Eşleşmezse kurma.
4. İç ZIP'i kalıcı, ayrı bir klasöre çıkar (manifest.json kökte olmalı). Edge adres çubuğunda `edge://extensions` → Geliştirici modu → Paketlenmemiş öğe yükle → manifest.json bulunan klasör. Sürüm 0.0.1. Web mağazası veya imzalı üretim yayını değildir.
5. Uzantıyı araç çubuğuna sabitle, normal ve proje test sohbetlerini aç, kontrol merkezini yenile. Yalnız gerekli isteğe bağlı izinleri ver: power (sistem uykusu; varsayılan kapalı), scripting (canlı kontrol/deneysel onaylı gönderim). Otomatik mod kapalıdır. İlk aşamada [saha protokolü](acceptance/FIELD-READINESS-R07.md) F01–F05 uygulanır.

## Güncelleme ve yedekleme

Tümünü durdur; bekleyen devri iptal et; sistem uykusu tercihini kapat ve koruma bırakma durumunu kontrol et. Yerel yedekleme ve geri yükleme → JSON dışa aktar: tercihler ve kişisel komutlar, çalışma checkpoint/sayaç/izin yetkisi değil. Yedeği kendinde sakla. Yeni paket hash'ini doğrula; mevcut yükleme klasörünü yedekle; aynı klasöre temiz yeni dosyaları çıkar ve edge://extensions üzerinde Yeniden yükle. Yeni ve eski dosyaları karıştırma. Aynı klasör kimliğini korumak tercih/yerel veri sürekliliğine yardımcı olur; şema uyumluluğu garanti değildir. Yeni kurulumda JSON önizleme/onayla geri yükleme yalnız tercihleri taşır. 5.3.0 yedeğini Lite yedeği olarak içe aktarma. R07 şema v3; eski sürümün yeni çalışma kayıtlarını okuyabileceği varsayılmaz.

## Sekme ve güç koruması

Sekme discard koruması dondurmayı önleme garantisi değildir. Edge performans ayarlarında kullanıcı isterse ChatGPT'yi uyku istisnasına ekler (edge://settings/system veya sürümdeki Performans bölümü), test bitince kendi eklediği istisnayı kaldırır. Genel uyku ayarını değiştirme. Sistem uykusu seçeneği yalnız etkin doğrulanmış hedefte, ekran kapanabilir; pil etkisi vardır, zorunlu uyku/kapak politikası engellenemez. Tümünü durdur, güç tercihini kapat, izinleri kaldır; release doğrulanamıyorsa uyarıyı kaydet, uzantıyı devre dışı bırak, gerekiyorsa tarayıcıyı yeniden başlat. Tarayıcıda destek varsa edge://discards üzerinden kullanıcının kendi sekmesindeki otomatik discard ayarını kontrol et; yalnız kendi değiştirdiğin ayarı eski haline al. Desteklenmeyen API başarı sayılmaz.

## Kaldırma ve geri dönüş

Önce Tümünü durdur, devri iptal et, güç/sekme korumasını bırak, yedekle. edge://extensions üzerinde Lite'ı devre dışı bırak veya kaldır. Önceki bağımsız profil/sürümüne dön. Eski paketle şema geri dönüşünde etkin çalışma kaydı taşınmaz; önceki yedek/profil kullanılır. Belirsiz dış işlemde gerçek sohbeti elle incele, yeniden gönderme veya yeni sohbet oluşturma yok. Bekleyen aday otomatik bağlanmaz; açık kullanıcı kararı gerekir. Saha hatasını adım, teknik kod ve anonim gözlemle bildir; parola, token, sohbet metni veya ayar yedeği gönderme.

Tüm kriterler, gerçek saha ve nihai yayın yetkisi tamamlanmadan RELEASE_READY=false.
