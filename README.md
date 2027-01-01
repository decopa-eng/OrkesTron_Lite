# OrkesTron Lite

ChatGPT için yerel, modüler Edge uzantısı. Geliştirme sürümü 0.0.1; yayın adayı değildir. Yerel komut hazırlama, ayar/kütüphane, oturum kontrolü, kullanıcı kontrollü sohbet devri ve isteğe bağlı native sistem uyku koruması uygulanmıştır.

**Deneysel onaylı tarayıcı gönderimi:** seçili etkin sohbet, değişmez komut önizlemesi, açık per-send onay ve isteğe bağlı scripting izni. Normal UI üzerinden tek gönderim girişimi; yeni user turn, assistant turn ve bitiş sinyali doğrulanırsa mevcut yerel sayaç artar. Sohbet/yanıt metni dışarı çıkarılmaz; kendi komutunun eşitliği yerel kontrol edilir. Belirsiz sonuçta tekrar yok. Gerçek Edge/ChatGPT saha kabulü ve uygunluk teyidi henüz yapılmadı. Otomatik gönderim, otomatik devir ve canlı otomatik tetikler kapalı. Yeni sohbeti ve bağlamı kullanıcı hazırlar.

Plan: [WORK_PLAN.md](WORK_PLAN.md). Mimari: [docs/architecture.md](docs/architecture.md). Son canlı bağlantı yerel kanıtı: [T07 live confirmed](docs/acceptance/T07-live-confirmed.md).

Yerel test (Node.js 22+): `npm test`. Üretim bağımlılığı yok. Ücretsiz public standard GitHub runner yalnız gerekli kaynak testlerini çalıştırır; ücretli/larger runner kullanılmaz.
