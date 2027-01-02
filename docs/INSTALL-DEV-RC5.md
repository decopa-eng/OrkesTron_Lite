# OrkesTron Lite — 0.0.1-dev-rc.5

Geliştirme saha adayı; nihai yayın değildir. [İndir](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53248339828/artifacts/18445846106) (GitHub oturumu gerekebilir; 2027-04-02 04:29:30 UTC sona erer). Dış ZIP içindeki OrkesTron-Lite-0.0.1-dev-rc.5.zip kurulum dosyasıdır.

1. RC.4 veya eski kurulumda tümünü durdur, bekleyen manuel devri iptal et, güç korumasını kapat ve korumanın bırakıldığını kontrol et. Tercih/komut yedeğini ve eski kurulum klasörünü sakla; gerekirse ayrı test profili kullan.
2. PowerShell: `Get-FileHash -Algorithm SHA256 .\\OrkesTron-Lite-0.0.1-dev-rc.5.zip`. Beklenen SHA-256: `9bbc913da0cb7223afdf20d28520c6de6ec176dcac91889a52f1af5d2d96620a`. Uyuşmazsa kurma.
3. ZIP'i temiz klasöre aç; manifest.json kökte. Edge'de eski uzantıyı devre dışı bırak, edge://extensions üzerinden temiz kurulum klasörünü yükle veya aynı kurulum yolunu temiz dosyalarla güncelleyip yeniden yükle. 5.3.0/RC.4 ile aynı profilde eşzamanlı çalıştırma.
4. Önce araç çubuğu ikonuna tıklayıp popup'ın yaklaşık 400px içerik genişliğinde okunabilir açıldığını, yatay taşma olmadığını, global stop ve üç çalışma alanının erişilebilir olduğunu kontrol et. Ardından manuel kullanım; deneysel onaylı/otomatik tercihlerin kapalı olduğunu kontrol et (eski tercihler korunabilir). Otomatik sohbet devri kullanılamıyor; worker restart açık kullanıcı sürdürmesi gerektirir. Yazılı yetki ve sağlayıcı uygunluğu doğrulanmadan canlı özellik denenmez.
5. Normal tarayıcı site istisnası yalnız kullanıcı tarafından yönetilir; otomatik izin değişikliği yok. Native yan panel desteklenmezse ayrı sayfa/popup. Güç API/izin yoksa durum uyarısı; koruma bırakma doğrulanamazsa önce durdur, sorun sürerse uzantıyı devre dışı bırak ve tarayıcıyı normal yeniden başlat.
6. [Tek hedefli saha protokolü](acceptance/R09-RC5-field-gate.md). Sorunda tümünü durdur, devri iptal et, güç korumasını kapat, uzantıyı devre dışı bırak; eski klasör/profil yedeğine dön. Gerekirse [RC.3](INSTALL-DEV-RC3.md) kullan. Önceki sürümün yeni kayıtları okuyacağı garanti edilmez; doğrudan depolama düzenleme yok.

[Paket kanıtı](acceptance/T11-dev-rc5.md). RELEASE_READY=false.
