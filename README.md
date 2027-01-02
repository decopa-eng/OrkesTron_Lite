# OrkesTron Lite

ChatGPT için yerel, modüler Edge uzantısı. Geliştirme sürümü 0.0.1-dev-rc.3 (manifest 0.0.1); kullanıcı onaylı eksik geliştirme RC, nihai ürün değildir. Yerel komut hazırlama, ayar/kütüphane, oturum kontrolü, kullanıcı kontrollü sohbet devri ve isteğe bağlı native sistem uyku koruması uygulanmıştır.

**Deneysel onaylı tarayıcı gönderimi (varsayılan kapalı):** seçili etkin sohbet, değişmez komut önizlemesi, açık per-send onay ve isteğe bağlı scripting izni. Normal UI üzerinden tek gönderim girişimi; yeni user turn, assistant turn ve bitiş sinyali doğrulanırsa mevcut yerel sayaç artar. Sohbet/yanıt metni dışarı çıkarılmaz; kendi komutunun eşitliği yerel kontrol edilir. Belirsiz sonuçta tekrar yok. Gerçek Edge/ChatGPT saha kabulü ve uygunluk teyidi henüz yapılmadı. Otomatik devam ayrı varsayılan kapalı tercih ile üretim bağlantısına sahiptir; gerçek arka plan/uygunluk/saha açık. Otomatik devir ve canlı otomatik devir tetikleri kullanılamıyor. Yeni sohbeti ve bağlamı kullanıcı hazırlar.

[Geliştirme ZIP artefaktı](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53232001340/artifacts/18437957993) · [Kurulum/geri dönüş](docs/INSTALL-DEV-RC3.md) · [T11 kabul kanıtı](docs/acceptance/T11-dev-rc3.md).

**Aktif geliştirme R09:** kullanıcı onaylı [Precision Graphite V2.0](docs/ui/PRECISION-GRAPHITE-V2.md) ve [UI iş planı](docs/ui/R09-UI-WORK-PLAN.md). Yeni tasarım uygulanıyor. Son doğrulanmış UI kaynak ae15ed9 (196/196 + Chromium DOM/UX, 66 layout, servis perf/ZIP, 100/500 karşılaştırmalı UI perf; review=[], iki görünüm stop ve stale/literal regresyonu); 2f39430 son yerel klavye/media/28 kontrast, 3/3 kaydırmada global stop, geniş ayrıntı erişimi, 5 sentetik PNG ve 100/500 perf doğrulandı; UI-11 yerel kabul 33c0e89 CI 53246099081 PASS; [RC.4 geliştirme paketi](docs/INSTALL-DEV-RC4.md) tarihsel teslim; gerçek Edge toolbar popup daralma kusuru bildirildi. Popup-specific 400px içerik minimumu (415/420px dış viewport) ve yeni CI bekliyor; yeni aday doğrulanmadan RC.4 kullanıma hazır sayılmaz. [UI sonrası tam kaynak denetimi](docs/audit/POST-UI-SOURCE-AUDIT.md) AUD-01 başladı. RC.3 ayrı sabit dağıtım. 32/73 kesin AC, 6/12 paket; önceki 39/73 R08 tarihsel. RELEASE_READY=false.

Plan: [WORK_PLAN.md](WORK_PLAN.md). Mimari: [docs/architecture.md](docs/architecture.md). Son canlı bağlantı yerel kanıtı: [T07 live confirmed](docs/acceptance/T07-live-confirmed.md).

Yerel test (Node.js 22+): `npm test`. Üretim bağımlılığı yok. Ücretsiz public standard GitHub runner yalnız gerekli kaynak testlerini çalıştırır; ücretli/larger runner kullanılmaz.
