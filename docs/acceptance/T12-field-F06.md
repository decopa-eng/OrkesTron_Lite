# T12 — F06 kısa bağlantı ve yeniden başlatma saha kanıtı

2027-01-02 Türkiye saati · OLP-001-R07 · teslim edilen 0.0.1-dev-rc.1, kaynak a139cb9c8bb914001f5d684843e90d747c1bb574. Cihazda ölçülen hash ve OS/Edge sürümü ayrıca bildirilmedi.

Kullanıcı “F06 kısa kurtarma testindeki sekiz kontrolün tamamı başarılı.” diye bildirdi.

| Kontrol | Kullanıcı saha sonucu |
|---|---|
| İki ayrı manuel oturum başlatma | PASS |
| Kısa internet bağlantısı kesintisi | PASS |
| Bağlantıyı geri açma ve listeyi yenileme | PASS |
| Kendiliğinden yeniden başlatma yok, sayaçlar değişmedi | PASS |
| Açık kullanıcı onayıyla güvenli sürdürme | PASS |
| Edge tamamen kapat/aç | PASS |
| Oturum kayıtları korundu, otomatik başlatma yok | PASS |
| Açık sürdürme ve Tümünü durdur | PASS |

Önceki T07-scheduler-recovery, R07-watchdog-resource ve T07-live-native-watchdog yerel kanıtlarıyla kısa gerçek bağlantı/tarayıcı kurtarma kanıtı tamamlandı. Bu manuel senaryo, canlı gönderim/devir sırasında kesinti veya gerçek otomatik zamanlayıcı kabulü değildir. T07-11/12, T12-02 ve T12-05 IN_PROGRESS; 24 saat, OS uyku, gerçek kaynak ölçümleri, kalan ana/segment ve proje senaryoları ile canlı kapsam açık. T07-13 gerçek CPU/RAM ölçümleri de bekliyor. Yeni tam AC kapatılmadı.

F01–F06 temel kullanıcı testleri başarılı. 24 saatlik ortak saha gözlemi nihai aday aşamasına bırakılır; kısa test uzun test yerine geçmez. Kullanıcıya aynı kontrolleri tekrar yaptırmadan önce kalan kod ve UX geliştirmeleri ele alınır. Otomatik devam/devir uygunluk bekleyen, varsayılan kapalı özelliklerdir; kullanıcı yönetimli etkinleştirme henüz uygulanmamıştır. Kaynak/RC değişmedi, CI tekrar yok. 39/73 kesin AC, 7/12 paket; RELEASE_READY=false.
