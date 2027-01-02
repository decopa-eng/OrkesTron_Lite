# T11 — R08 geliştirme saha adayı RC.3

2027-01-02 · OLP-001-R08 · nihai yayın değildir.

- Sabit kaynak `db8472c7c2752e3c739a85e3cfd8a718f6d5d29f`. [Foundation CI](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53231800905), job 164846381847: 186/186 PASS, fail/skip 0; Chromium DOM, performans ve deterministik ZIP PASS.
- [Paketleme](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53232001340), job 164847011713: success. [Artifact 18437957993](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53232001340/artifacts/18437957993), expiry 2027-04-02 01:51:26 UTC. 41 dosya, 293653 kaynak bayt. İç ZIP 99724 bayt SHA-256 `9351b90e80c5f1677df81693e3aec6639b5c77689f3098987b6ca44557945b6a`. Dış ZIP 100776 bayt SHA-256 `128be6ee3332b025cba0707fe212e8e541764395874b22c2f9d00371c0b6e038`.
- Artifact ayrıca indirildi; dış/iç ZIP hash ve CRC, BUILD.json kaynak ve kapalı özellik bildirimleri, checksum, 41 unique manifest/src yolu, toplam kaynak baytı, manifest v3 ve dağıtım sınırı doğrulandı.
- RC.2'den sonraki düzeltmeler: seçili hedef, manuel devir kapsamı, güvenli duruş, koruma cleanup, scheduler, tanılama gizliliği ve kalıcı kayıt doğrulaması. Worker boundary journal hazırlık modülüdür, üretimde recovery bağlantısı yoktur. Otomatik devir yoktur. Canlı tercihler yeni kurulumda varsayılan kapalı; önceden etkinleştirilmiş tercihler ayrıca kontrol edilmelidir. Yazılı uygunluk teyidi yok.
- [Kurulum ve geri dönüş](../INSTALL-DEV-RC3.md). Saha kabulü yapılmadı. RC.1/2 kanıtı otomatik olarak RC.3 saha PASS sayılmaz. Yalnız değişen kapsam için hedefli saha ve nihai 24 saat gözlem gerekir.

39/73 kesin AC, 7/12 paket. RELEASE_READY=false.
