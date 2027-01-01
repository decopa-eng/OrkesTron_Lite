# R07 — T07-16–20 yerel devir kontrolcüsü ve ana oturum kabulü

2027-01-01 · OLP-001-R07 · kaynak `bac10f620ff47d912595245d7fba4e8c578bb722`.

## Kabul ve sınırlar

| AC | Sonuç |
|---|---|
| T03-01/02/03 | PASS — strict politika ve kayıt, tek yerel revizyon, aday çakışması, yedek/yeniden açılış; mevcut T03-04/05/06 korunur |
| T06-01/03/04/05 | PASS — mevcut tek durum makinesi, tek rezervasyon ve ana oturum, restart/uncertain ve seçili/global stop; önceki yerel regresyon korunur |
| T07-15 | PASS — mevcut master ID, tek count, segment başlangıcı ve kalan hedef, eski kimlik, aday izolasyonu, 101 ardışık sentetik aktarım, kapasite sınırı, 997/1000 hesapları ve önceki safe-integer kanıtı |
| T06-02, T07-14 | IN_PROGRESS — mevcut sayaç ve saf politika başarılı; gerçek etkin süre ve kesin uzunluk sinyali bağlantısı açık |
| T07-16–20 | IN_PROGRESS — yerel servis ve sentetik native metadata/depolama testleri PASS, runtime/UI bağlantısı, canlı uygunluk ve gerçek F açık |

## Uygulama

- `rollover-transfer.js` ve mevcut tek `sessions.js` yazıcısı: READY ve açık teyit, doğrulanabilir route, mevcut revizyon, bekleyen kanıt yok; devir rezervasyonu kalıcı PAUSED, pending ID/count/index/scope ve rezervasyon anında gözlenen aday dışlama listesi. WAITING bitmeden aktarım yok, dolayısıyla kalan bekleme atlanmaz.
- Aday yeni sohbet olduğuna, bağlamın aktarıldığına ve güvenli duruma ilişkin açık kullanıcı teyidi; bunlar kullanıcı beyanıdır, modelin bağlamı anladığı veya sohbetin gerçekten yeni oluşturulduğu sağlayıcı tarafından kanıtlanmış sayılmaz. Eklenti hiçbir sohbeti açmaz, silmez, kapatmaz, içerik okumaz veya göndermez. Native URL'de açık normal/proje route kimliği; başlık veya tahmin yok. Route eşleşmesi gerçek proje üyeliğinin sağlayıcı kanıtı değildir. Aday önceki kaynak, rezervasyonda mevcut açık sohbet veya kayıtlı checkpoint olamaz. Adayın tercihleri sessizce değiştirilmez.
- Tek yerel commit/readback: eski checkpoint anahtarı kaldırılır (eski gerçek sohbet korunur), aynı master/total/settings/text yeni checkpoint'e taşınır; segment index+1, startCount=count, activeMs=0, PAUSED. Açık resume ve taze hedef doğrulaması; scope sonradan değişirse resume/prepare reddedilir ve aktif durum uzlaştırmada müdahaleye alınır. Hiçbir devir sayaç artırmaz.
- Worker restart pending -> ROLLOVER_UNCERTAIN; taze kullanıcı teyidi ve aday ile yerel kurtarma. Stop pending'i iptal eder; seçili kaynak/aday stop işlemi commit sırasında gelirse taşınan hedef de durdurulur, başka master etkilenmez. Kaybolan write ACK mevcut store readback ile uzlaştırılır. Koruma sync ile bırakılır; yeni hedef duraklatılmış, açık resume ile edinim.
- V3 geliştirme şemasına optional transfer kaydı eklendi, önceki v3 kaynak bu yeni alanı okuyamaz; henüz yayımlanmış RC değil. History en çok 500 önceki chatKey; başlangıç dışlama listesi en çok 500, mevcut 512 KiB store sınırı da geçerli. Bu toplam tur sınırı değildir; yeni devir kapasitesi dolunca kayıt korunarak hata verir. Başlık/metin arşivi, harici kütüphane veya izin yok. UI/messaging/background capability varsayılan kapalı; manuel-only servis testinde sentetik gönderim bayrakları false, gerçek ChatGPT gönderimi/sohbet oluşturma yok.

## CI

| Run | Kaynak | Sonuç |
|---|---|---|
| [#30](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53196579817) | 41c4ef4e39f03dc651d8d02c3bf1eb3dfb4c0ba3 | 94/94, tüm adımlar PASS |
| [#31](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53196889166) | ade0bb31c7eecd0ec22e84a29717bc28098340bb | 95/96; yeni yarış testindeki ikinci aktif master'ın tab fixture'ı yok, uzlaştırma haklı olarak state/revision değiştirdi, COMMAND_STALE. Test gerçek iki açık sekmeye düzeltildi, kontrol gevşetilmedi. |
| [#32](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53197003291) | 110eff1f0cf75c8849734befa6cf1411836aff78 | 96/96, tüm adımlar PASS |
| [#33](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53197242589) | `bac10f620ff47d912595245d7fba4e8c578bb722` | 98/98, 0 fail, 0 skip; Chromium DOM, performans, ZIP PASS; job 164735961217, ücretsiz standard Ubuntu runner |

101 ardışık sentetik devir: her commit'te tek master, count 101, kalan 4/105, eski hedef reddi. Manuel-only servis testi: explicit project route, source kapandıktan sonra yerel transfer, 0 count, PAUSED, açık resume ve NOT_SENT, yeniden başlatmada PAUSED. 500 geçmiş kaydı testinde yeni rezervasyon reddedilir, kayıt birebir korunur. 98 Node grubunda önceki 89 korunur, 9 yeni. Son deterministik test ZIP: 35 dosya, 199564 kaynak bayt, 69766 ZIP bayt, SHA-256 ef92942ee9d7d89536e3d712b2e331c219646ccd1684e11ff2d77825f937b4b6. Gerçek dağıtım RC değil.

Kesin kabul 27/73, paket 5/12. T07-03/04 BLOCKED, gerçek canlı devir ve Edge saha açık, RELEASE_READY=false.
