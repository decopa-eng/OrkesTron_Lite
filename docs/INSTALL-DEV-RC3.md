# OrkesTron Lite — 0.0.1-dev-rc.3

Geliştirme saha adayı; nihai yayın değildir. [İndir](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53232001340/artifacts/18437957993) (GitHub oturumu gerekebilir; 2027-04-02 01:51:26 UTC sona erer). Dış ZIP içindeki OrkesTron-Lite-0.0.1-dev-rc.3.zip kurulum dosyasıdır.

1. Önce tümünü durdur, bekleyen devri iptal et, güç korumasını kapat ve koruma bırakma durumunu kontrol et. Tercih/komut yedeğini ve eski kurulum klasörünü sakla.
2. PowerShell: `Get-FileHash -Algorithm SHA256 .\\OrkesTron-Lite-0.0.1-dev-rc.3.zip`. Beklenen SHA-256: `9351b90e80c5f1677df81693e3aec6639b5c77689f3098987b6ca44557945b6a`. Uyuşmazsa kurma.
3. ZIP'i ayrı klasöre aç; manifest.json kökte. Edge'de eski uzantıyı devre dışı bırak; temiz dosyalarla aynı kurulum yolunu güncelle ve edge://extensions üzerinden yeniden yükle veya ayrı test profili kullan. 5.3.0 ile aynı profilde eşzamanlı çalıştırma.
4. Deneysel onaylı/otomatik tercihlerin kapalı olduğunu kontrol et. Eski ayarlarda etkin olabilir; yazılı uygunluk teyidi ve ayrı saha kanıtı olmadan açma. Otomatik devir üretimde yok; worker restart açık sürdürme gerektirir.
5. Yalnız etkilenen manuel hedef, güvenlik duruşu, manuel devir, tanılama ve koruma işlevlerini kontrol et. Önceki [saha protokolü](acceptance/FIELD-READINESS-R07.md) kullanılır, eski kaynak/hash sonuçları yeni adayın kanıtı değildir. Sorunda durdur, devre dışı bırak, eski klasör/profil yedeğine dön. Önceki sürümün yeni kayıtları okuyacağı garanti edilmez.

[RC.3 hedefli saha (D01–D04)](acceptance/R08-RC3-field-gate.md) · [RC.3 kanıtı](acceptance/T11-dev-rc3.md) · [Genel kurulum ve geri dönüş](INSTALL-DEV-RC.md). RELEASE_READY=false.
