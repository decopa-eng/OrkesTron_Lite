# T12 — İlk gerçek Edge saha kanıtı

2027-01-02 Türkiye saati · OLP-001-R07

Referans: kullanıcıya teslim edilen 0.0.1-dev-rc.1, kaynak a139cb9c8bb914001f5d684843e90d747c1bb574, beklenen iç ZIP SHA-256 30169427e2d341ef9bc355b25ff2c2425bc9e435e83bc836bb028dc69978b956. Kullanıcı kurulumun tamamlandığını bildirdi, dört arayüz ekran görüntüsü sağladı ve aşağıdaki adımların sorunsuz olduğunu teyit etti. Cihazda hesaplanan hash, Edge/Windows sürümü ve DPI sayısal olarak ayrıca bildirilmedi; referans değerleri cihazda ölçülmüş kabul edilmez. Ekran görüntüleri ve özel sohbet başlıkları public depoya eklenmedi.

| Kanıt | Gözlenen / kullanıcı teyidi |
|---|---|
| F01 çekirdek | Gerçek kontrol merkezi ve native yan panel açılıyor, iki sohbet listeleniyor. Normal ve proje sohbeti ayrı sekmelerde açılıp yenileme ile bulunuyor; doğru sekmeye geçiş başarılı. Görüntülerde yatay taşma görülmedi. |
| F02 çekirdek | Seçili sohbet başlatıldı, kopyala düğmesi etkinleşti, komut gönderilmeden kopyalandı; duraklat/sürdür/durdur başarılı ve diğer sohbet etkilenmedi. Tam önizleme ekran görüntüsünde görünür. |
| T07-02 | PASS, önceki U/I (T07, T08 ve #55 regresyon) ile kullanıcı kontrollü gerçek manuel kopyalama/hedefe geçiş kanıtı birleşti. Manuel kopyanın sayaç artırmaması yerel kanıtla doğrulandı; cihazdaki sayaç sayısı ayrıca raporlanmadı. Canlı gönderim veya yanıt tamamlanması kabulü değildir. |
| T07-01 / T08 / T09 | IN_PROGRESS; başlık değişimi/kapanış, mükerrer görünüm, bilinmeyen hedef, ayrı sayfa, arama/toplu seçim, dil/tema/ölçek ve kalan UX koşulları tümüyle raporlanmadı. |
| T12-01/02 | IN_PROGRESS. F01/F02 çekirdek başarılı, geniş saha protokolü henüz tamamlanmadı. |
| F03–F06 | NOT_TESTED (bu kayıt itibarıyla). |
| F07/F08 | Uygunluk/üretim kapısı açık değil; otomatik mod/devir kapalı. |

## Gözlenen UX geliştirme adayları

- Normal/proje sohbet türü etiketi eksik; kullanıcı arayüzden türü ayırt edemedi. Native metadata üzerinden türetilmiş, içerik veya proje adı toplamayan gösterge değerlendirilecek.
- Dar panelde fazla dikey boşluk, küçük metin ve düğmeler, uzun sohbet satırı, büyük komut önizlemesi; panelde gereksiz panel açma düğmesi, başlangıç öncesi “Hazır” ifadesi, pasif kontrol okunabilirliği. Görsel inceleme bulgularıdır; ölçülmüş erişilebilirlik hatası veya tüm DPI değerlerinin sonucu değildir.
- Kaynak değiştirilmedi; mevcut RC üzerinde bağımsız saha devam eder. Yeni kaynak/ZIP gerektiğinde yalnız etkilenen kanıtlar yeniden alınır.
- Kullanıcının sonraki geliştirme yönlendirmesi: uygunluk teyidi bekleyen işlevlerin varsayılan kapalı geliştirilmesi ve belge kapsamına göre kendisinin yönetebileceği etkinleştirme/devre dışı bırakma prosedürü. Bu henüz uygulanmış değildir; mevcut kullanım sınırları ve güvenlik korumaları korunur.

Sıradaki F03 ve kalan bağımsız saha. 36/73 kesin AC, 7/12 paket. RELEASE_READY=false.
