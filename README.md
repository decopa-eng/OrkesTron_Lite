# OrkesTron Lite

ChatGPT için yerel, modüler Edge uzantısı. Geliştirme sürümü 0.0.1; yayın adayı değildir. Yerel komut hazırlama, ayar/kütüphane, oturum kontrolü, kullanıcı kontrollü sohbet devri ve isteğe bağlı native sistem uyku koruması uygulanmıştır. Sohbeti ve bağlamı kullanıcı hazırlar; uzantı yeni sohbet oluşturmaz, sohbet içeriğini okumaz veya mesaj göndermez. Otomatik/onaylı gönderim, canlı limit/tur/süre tetikleri ve otomatik devir etkin değildir. Gerçek Edge saha kabulü açık.

Plan: [WORK_PLAN.md](WORK_PLAN.md). Mimari: [docs/architecture.md](docs/architecture.md). Son yerel kalite kaydı: [T10 R07](docs/acceptance/T10-R07.md).

Yerel test (Node.js 22+): `npm test`. Üretim bağımlılığı yok. Ücretsiz public standard GitHub runner yalnız gerekli kaynak testlerini çalıştırır; ücretli/larger runner kullanılmaz.
