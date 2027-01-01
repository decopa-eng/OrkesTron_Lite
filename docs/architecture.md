# T02 — Modüler altyapı sözleşmesi

- core/state.js: doğrulanmış altyapı durumu; UI/platform bağımsız. T03/T06 gerçek ayar/oturum şemaları.
- adapters/chatgpt/capabilities.js: salt yetenek bilgisi; PLANNED/BLOCKED, sağlayıcı bağlantısı veya gönderim yok. T07 ayrı kabul.
- prompts/validation.js: saf komut boşluk kontrolü; orijinal metni değiştirmez. T04/T05 tam sınır/Unicode/kütüphane kabulü.
- services/storage.js: storage.local okuma kapsülü, ol.bootstrap.v1; bu aşamada yazım yok. Girdi platform storage alanı, çıktı ham kayıt veya hata.
- services/messaging.js: ui.status v1, tam iki alan, yalnız uzantının kendi izinli popup sayfası; yabancı sender, tab içi sender, bilinmeyen mesaj/sürüm reddedilir. Başarı {ok:true,data:{state,capabilities}}, hata {ok:false,error}; INVALID_REQUEST, UNAUTHORIZED, STATE_UNAVAILABLE. Sağlayıcı olayları kabul edilmez; gelecekte ayrı tip ve yetki sözleşmesi gerekir.
- background.js: platform giriş noktası ve bağımlılık bileşimi. Durum her istekte depodan okunur; worker yeniden yaratılırsa aynı doğrulanmış sonuç. Gerçek worker yaşam döngüsü saha/entegrasyon testinde ayrıca doğrulanır.
- ui/popup: sunum, salt durum isteği. UI depoya erişmez; metin textContent ile gösterilir. T08/T09 gerçek kontrol arayüzü.
- Bağımlılık yönü: background -> services/adapters; messaging -> core; popup -> platform mesajı; prompt doğrulaması saf. Sentetik storage/provider fixture enjekte edilebilir. Üretim bağımlılığı sıfır.
- Yalnız storage izni; hiçbir host izni, content script, ağ isteği veya otomatik gönderim yetkisi yok. Sonraki gerekli izinler ilgili görevde gerekçelendirilir.

Sözleşme sürümü 1. Nihai oturum, yedek, prompt ve sağlayıcı olay şemaları ilgili paketlerde tamamlanır.
