# OrkesTron Lite — 0.0.1-dev-rc.4

Geliştirme saha adayı; nihai yayın değildir. [İndir](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53246383434/artifacts/18445480233) (GitHub oturumu gerekebilir; 2027-04-02 04:10:24 UTC sona erer). Dış ZIP içindeki OrkesTron-Lite-0.0.1-dev-rc.4.zip kurulum dosyasıdır.

1. RC.3 veya eski kurulumda tümünü durdur, bekleyen manuel devri iptal et, güç korumasını kapat ve korumanın bırakıldığını kontrol et. Tercih/komut yedeğini ve eski kurulum klasörünü sakla; gerekirse ayrı test profili kullan.
2. PowerShell: `Get-FileHash -Algorithm SHA256 .\\OrkesTron-Lite-0.0.1-dev-rc.4.zip`. Beklenen SHA-256: `153cebebe5d96e2d3d2f84339d85e8f0b9cd03b83e777a73c3bc0101ee5158ca`. Uyuşmazsa kurma.
3. ZIP'i temiz klasöre aç; manifest.json kökte. Edge'de eski uzantıyı devre dışı bırak, edge://extensions üzerinden temiz kurulum klasörünü yükle veya aynı kurulum yolunu temiz dosyalarla güncelleyip yeniden yükle. 5.3.0/RC.3 ile aynı profilde eşzamanlı çalıştırma.
4. Manuel kullanım; deneysel onaylı/otomatik tercihlerin kapalı olduğunu kontrol et (eski tercihler korunabilir). Otomatik sohbet devri kullanılamıyor; worker restart açık kullanıcı sürdürmesi gerektirir. Yazılı yetki ve sağlayıcı uygunluğu doğrulanmadan canlı özellik denenmez.
5. Normal tarayıcı site istisnası yalnız kullanıcı tarafından yönetilir; otomatik izin değişikliği yok. Native yan panel desteklenmezse ayrı sayfa/popup. Güç API/izin yoksa durum uyarısı; koruma bırakma doğrulanamazsa önce durdur, sorun sürerse uzantıyı devre dışı bırak ve tarayıcıyı normal yeniden başlat.
6. [Tek hedefli saha protokolü](acceptance/R09-RC4-field-gate.md). Sorunda tümünü durdur, devri iptal et, güç korumasını kapat, uzantıyı devre dışı bırak; eski klasör/profil yedeğine dön. Gerekirse [RC.3](INSTALL-DEV-RC3.md) kullan. Önceki sürümün yeni kayıtları okuyacağı garanti edilmez; doğrudan depolama düzenleme yok.

[Paket kanıtı](acceptance/T11-dev-rc4.md). RELEASE_READY=false.
