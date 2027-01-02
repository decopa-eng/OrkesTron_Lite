# T12 — F05 sekme ve güç koruması saha kanıtı

2027-01-02 Türkiye saati · OLP-001-R07 · teslim edilen 0.0.1-dev-rc.1 (kaynak a139cb9c8bb914001f5d684843e90d747c1bb574). Cihazda hesaplanan hash, OS/Edge sürümü ayrıca bildirilmedi.

Kullanıcı “F05 koruma testindeki yedi kontrolün tamamı başarılı.” diye bildirdi.

| Kontrol | Kullanıcı saha sonucu |
|---|---|
| İki ayrı manuel oturum, korunan sekme 2 | PASS |
| Görünüm ve bildirim bölümü | PASS |
| İsteğe bağlı sistem uyku koruması ve izin | PASS |
| Sistem uyanıklığı istendi | PASS |
| İlk oturumu durdur, korunan sekme 1 ve ortak güç isteği devam | PASS |
| Son oturumu durdur, korunan sekme 0 ve güç isteği bırakıldı | PASS |
| Güç tercihini kapat | PASS |

T07-06/07 PASS: [önceki S/U/I kanıtı](T07-protection.md) ve #55 regresyonu ile gerçek Edge normal edinim/bırakma F05 kullanıcı teyidi birleşti. Önceki yerel kanıt izin kaybı, sahiplik/restore, override, restart ve izolasyon şartlarını kapsar. Kullanıcı cihazındaki UI koruma sayısı native readback üzerinden gelir; Windows'un fiilen uyumadığını veya tüm sekme dondurma durumlarını engellediğini ispatlamaz. Son güç isteği bırakma gözlemi kullanıcı teyididir; bağımsız OS ölçümü değil. T12-05 IN_PROGRESS; 24 saat gerçek arka plan, gerçek/simüle uyku ayrımı, restart, site istisnası ve diğer ortam kanıtları açık. F06 kısa kurtarma testi sırada. Otomatik devam/devir ve gerçek canlı uygunluk açık. Kaynak ve RC değişmedi, CI tekrar yok. 39/73 kesin AC, 7/12 paket; RELEASE_READY=false.
