# OrkesTron Lite — 0.0.1-dev-rc.2

Geliştirme sürümü, nihai yayın değil. Kaynak `4d6703c495686e9755ee924c0c71962a1e36e71e`, manifest 0.0.1, 40 dağıtım dosyası. [İndir](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53226426032/artifacts/18436291853) (GitHub oturumu gerekebilir; artifact 2027-04-02 00:59:48 UTC sona erer). Dış ZIP'teki **OrkesTron-Lite-0.0.1-dev-rc.2.zip** kurulum dosyasıdır. Doğrudan iç ZIP teslim edildiyse dış ZIP adımı gerekmez.

## Yenilikler ve eksikler

- Normal/proje/bilinmeyen sohbet türü etiketi, başlatılmadı durumu, kompakt görünüm ve kısa kaydırılabilir önizleme.
- Onaylı gönderim ve otomatik devam ayrı tercihler, yeni kurulumda varsayılan kapalı. Gelişmiş **Deneysel özellikler ve yetki** bölümü. Tercih izin belgesi değildir; etkinleştirme tek başına işlem başlatmaz. Yazılı uygunluk teyidi gelmeden iki tercihi de kapalı tut. Önceden yerel olarak etkinleştirilmiş tercih güncellemeyle korunabilir; iki kutunun da kapalı olduğunu doğrula.
- Otomatik sohbet devri yalnız yerel fixture, üretimde kullanılamıyor. Gerçek yeni sohbet/bağlam ve otomatik saha kabulü açık. Manuel işlevler ve korumalar korunur. Gerçek MV3/arka plan davranışı ve 24 saat henüz kabul edilmedi.

## RC.1 üzerinden güvenli güncelleme

1. Tümünü durdur; varsa bekleyen devri iptal et, sistem uyku tercihini kapat, korumaların bırakıldığını kontrol et. Kendi tercih/komut JSON yedeğini ve eski kurulum klasörünü sakla. Aktif checkpoint/izin yetkisi yedeğe dahil değildir.
2. PowerShell: `Get-FileHash -Algorithm SHA256 .\OrkesTron-Lite-0.0.1-dev-rc.2.zip`. Beklenen değer `8dd18393091fa7500ebe60901fe1e6b4367cda08994201513ad3307d1a26f09b`. Uyuşmazsa kurma.
3. RC.2 ZIP'ini önce ayrı klasöre aç; manifest.json kökte. Edge'de uzantıyı devre dışı bırak; eski klasörün yedeği alındıktan sonra aynı yükleme yolundaki eski kaynak dosyalarını temiz yeni dosyalarla değiştir (karıştırma). edge://extensions üzerinden Yeniden yükle, gerekirse etkinleştir. Aynı klasör/uzantı kimliği tercih sürekliliğine yardımcı olur. Ayrı profil/yeni kurulum da mümkün; eski 5.3.0 ile aynı profilde eşzamanlı çalıştırma.
4. Kontrol merkezini aç: normal/proje sohbeti tür etiketi, okunabilir dar panel ve iki canlı tercih kapalı kontrolü. Başlatılmamış oturum doğru görünmeli. Önceki manuel kontrolleri gereksiz yere tekrar etme; yalnız değişen işlevlerde sorun bildir. Gerçek gönderim veya otomatik devir deneme.
5. Sorunda önce durdur/devre dışı bırak, önceki klasör yedeğine veya eski ayrı profile dön. Eski sürümün yeni kayıtları okuyacağı garanti edilmez. Şema/izin değişimi olmadan da yerel tercih yedeğini koru. Ayrıntılı genel [kurulum ve geri dönüş](INSTALL-DEV-RC.md).

[RC.2 kabul kanıtı](acceptance/T11-dev-rc2.md) · [Önceki RC.1 saha protokolü](acceptance/FIELD-READINESS-R07.md). RELEASE_READY=false.
