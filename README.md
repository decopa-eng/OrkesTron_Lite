# OrkesTron Lite

ChatGPT için yerel, modüler Edge uzantısı. Geliştirme sürümü 0.0.1-dev-rc.2 (manifest 0.0.1); kullanıcı onaylı eksik geliştirme RC, nihai ürün değildir. Yerel komut hazırlama, ayar/kütüphane, oturum kontrolü, kullanıcı kontrollü sohbet devri ve isteğe bağlı native sistem uyku koruması uygulanmıştır.

**Deneysel onaylı tarayıcı gönderimi (varsayılan kapalı):** seçili etkin sohbet, değişmez komut önizlemesi, açık per-send onay ve isteğe bağlı scripting izni. Normal UI üzerinden tek gönderim girişimi; yeni user turn, assistant turn ve bitiş sinyali doğrulanırsa mevcut yerel sayaç artar. Sohbet/yanıt metni dışarı çıkarılmaz; kendi komutunun eşitliği yerel kontrol edilir. Belirsiz sonuçta tekrar yok. Gerçek Edge/ChatGPT saha kabulü ve uygunluk teyidi henüz yapılmadı. Otomatik devam ayrı varsayılan kapalı tercih ile üretim bağlantısına sahiptir; gerçek arka plan/uygunluk/saha açık. Otomatik devir ve canlı otomatik devir tetikleri kullanılamıyor. Yeni sohbeti ve bağlamı kullanıcı hazırlar.

[Geliştirme ZIP artefaktı](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53226426032/artifacts/18436291853) · [Kurulum/geri dönüş](docs/INSTALL-DEV-RC2.md) · [T11 kabul kanıtı](docs/acceptance/T11-dev-rc2.md).

Plan: [WORK_PLAN.md](WORK_PLAN.md). Mimari: [docs/architecture.md](docs/architecture.md). Son canlı bağlantı yerel kanıtı: [T07 live confirmed](docs/acceptance/T07-live-confirmed.md).

Yerel test (Node.js 22+): `npm test`. Üretim bağımlılığı yok. Ücretsiz public standard GitHub runner yalnız gerekli kaynak testlerini çalıştırır; ücretli/larger runner kullanılmaz.
