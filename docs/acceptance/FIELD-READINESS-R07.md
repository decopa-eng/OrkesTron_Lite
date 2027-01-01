# OLP-001-R07 — Saha geçiş ön hazırlığı

2 Ocak 2027 · Ön hazırlık; RC veya saha kabulü değildir.

## 1. Sabit referans ve geçiş kapısı

- İncelenen main: `3977eeb720556690f236471f5427053d336e7ab6`.
- Son test edilen kaynak: `a139cb9c8bb914001f5d684843e90d747c1bb574`.
- Git tree karşılaştırması: manifest ve src altında 38 normal dosya (266809 bayt) aynı blob/mode/size; tests, package.json ve workflow blob kimlikleri de aynı.
- [Foundation CI #55](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53216364726) job 164796622247: completed/success, 146/146 Node, 0 fail, 0 skip; Chromium DOM, performans ve ZIP kontrolü PASS. Bu CI gerçek Edge/ChatGPT saha değildir.
- Referans ZIP **bellek içi**: 91083 bayt, SHA-256 `30169427e2d341ef9bc355b25ff2c2425bc9e435e83bc836bb028dc69978b956`. Gerçek dağıtım dosyası veya indirme bağlantısı henüz yok.
- 32/73 kesin AC, 6/12 paket. T11-01/02/03 ve T12 açık. T10 önceki yerel güvenlik kabulü yeni canlı yüzeyin bağımsız güvenlik denetimi değildir. Sonraki T11 kapısı: kalan tamamlanabilir S/U/I, değişen canlı yüzeyin risk odaklı incelemesi, bilinen kritik/yüksek yerel engellerin değerlendirilmesi, sabit kaynak, gerçek ZIP/readback ve erişilebilir link. T07-03/04 uygunluk engelleri giderilmedikçe **eksik geliştirme RC için açık kullanıcı kararı** gerekir. Bu belge karar değildir.
- Deneysel onaylı mod kodda mevcut; gerçek uygunluk/Edge davranışı henüz doğrulanmadı. Otomatik devam motoru yerel fixture'da mevcut, üretim kapalı. Otomatik devir ve gerçek tetikler kapalı. Yazılı izin belgesi görülmedi. Başarılı manuel saha canlı kabulün yerine geçmez.

## 2. Kullanıcının hazırlığı (paket gerekmeden)

1. Edge ve Windows sürümünü hazır tut (edge://settings/help, winver). İşletim sistemi ölçeği ve monitör sayısını not et. Mevcut 5.3.0'ı kaldırma; ayarlarını kendi yedekleme yöntemiyle sakla. Lite ile aynı test profilinde eşzamanlı çalıştırma; 5.3.0'ı geçici devre dışı bırak veya ayrı test profili kullan. Hesap parolası/token gerekmez.
2. Hassas içerik taşımayan normal sohbet ve bir proje sohbeti, gerekirse ayrı pencere hazırla. Yeni test sohbetlerinde önceden normal elle gönderilmiş kısa bir mesaj ve tamamlanmış yanıt olsun (deneysel preflight için). Kullanım kotası doluysa canlı deneme yapılmaz. İş sohbetlerini bozma.
3. Geliştirme RC kararı ver: yalnız deneme amaçlı, otomatik devam/devir kapalı ve gerçek saha/nihai yayın kabulü yok. Yazılı teyit geldiğinde kapsamı ayrı değerlendir; belge gelmeden doğrulanmış izin varsayılmaz. Kullanıcı paylaşacaksa kişisel/hesap bilgilerini maskeleyebilir.

## 3. T11 gerçek paket hazırlandıktan sonra tek saha protokolü

Kurulumdan önce RC kimliği (kaynak commit, ZIP SHA-256, boyut, Edge/Windows sürümleri) kaydedilir. PowerShell: `Get-FileHash -Algorithm SHA256 .\OrkesTron-Lite-dev.zip` (dosya adına göre). Sonuç yayınlanan hash ile aynı değilse kurma. ZIP'i ayrı klasöre çıkar; manifest kökte. edge://extensions → Geliştirici modu → Paketlenmemiş öğe yükle → manifest klasörü. Bu bölüm bir kurulum hazırlık tarifidir, mevcut indirme linki değildir. İzinleri incele, yalnız ihtiyaç duyulan optional izinleri aç. Eski ve yeni kaynak dosyalarını karıştırma.

| Adım | İşlem | Beklenen sonuç / ortak AC |
|---|---|---|
| F01 | İki test sohbeti, panel ve ayrı sayfa, seçili hedef; farklı başlık/aynı sohbet kopyası, normal/proje; 320 CSS px ve geniş panel | Doğru liste/kimlik, tek satır, örtme yok, bilinmeyen pasif; T07-01, T08-01/02, T09-01, T12-01 |
| F02 | Manuel mod, geçerli komut önizleme, küçük hedef; Başlat, Komutu kopyala, Duraklat/Sürdür, Durdur; filtre ve seçili ayar kopyalama | Kopya gönderim/sayaç değildir; bağımsız oturum, doğru hata/rozet; T07-02, T08-03/04/05/06, T09-02/03, T12-02 |
| F03 | Dil TR/EN, tema, kompakt, yazı ölçeği; %100/%150/%200 OS DPI (mevcut cihazda uygulanabilenler), Tab/Shift+Tab; görünümü yenile | Okunabilirlik, odak, kalıcı hata ve ayarlar; T09-04/05, T10-04, T12-01. T10.md yedi işlem hedefleri ayrıca ölçülür. |
| F04 | Manuel akıllı devir: boş taslak, güvenli durum, Devir için duraklat; yeni sohbeti kendin aç, bağlamı kendin hazırla, aday ve üç teyit, Yerel oturumu aktar, sonra Sürdür. Normal ve aynı proje, ayrı master; yanlış projede aktarım yok. | Eski sohbet kalır, yeni hedef PAUSED, ana sayaç korunur, segment sıfırlanır, tek aktif; T07-16–20, T08-07, T12-06 manuel bölüm. Gerçek iş turu üretmeyen manuel modda sıfır sayaç da geçerli; doğrulanmış sıfır dışı sayaç aktarımı için desteklenen canlı yol ayrı. |
| F05 | Aktif manuel hedefte sekme koruması, sonra duraklat/durdur; isteğe bağlı system awake aç/kapat, son etkin oturumu durdur. Kullanıcı isterse Edge performans ayarından yalnız ChatGPT site istisnası ekler. | Edinim/bırakma ve durum görünür; monitör kapanabilir, diğer siteler etkilenmez; T07-06/07, T12-05. Native API desteklenmiyorsa UNAVAILABLE; yanlış başarı yok. |
| F06 | Yerel oturum açıkken güvenli bağlantı kaybı, tarayıcı yeniden açılışı; gerekirse gerçek uyku/uyanma veya ayrı belirtilmiş simülasyon, 24 saat tek temsilî arka plan gözlemi, iki sekme. | Yeni yetki yok, kullanıcı açık sürdürür, yanlış/mükerrer işlem yok; T07-11/12/13, T12-02/05. Süre eksikse NOT_TESTED. 24 saat sürekli gönderim zorunlu değil. |
| F07 | Yalnız izinli mekanizma/uygunluk teyit edilince, deneysel onaylı mod; rollover kapalı, hedef 1, boş taslak, zararsız kullanıcı komutu, seçili etkin sekme; Başlat sonra Bu komutu onayla ve gönder; sonucu gözle. | Başlat göndermez, tek açık onay, gerçekten bir yeni kullanıcı mesajı ve bir yeni tamamlanmış yanıt, sayaç 0→1, COMPLETE. Başarısız/belirsizse DUR, yeniden gönderme yok. T07-03/08/09/10, T12-03 onaylı bölüm; bu kanıt yoksa BLOCKED/NOT_TESTED. |
| F08 | Otomatik devam ve otomatik devir | Mevcut build'de kapalı, denenmez. Uygunluk ve üretim bağlantısı sonrası ayrı küçük doğal test; T07-04, T12-03 otomatik, T12-06 otomatik. |

Ağ/limit/uyku testinde devam eden gerçek iş veya kullanıcı taslağını riske atma. Kullanım sınırı, güvenlik kontrolü, bellek baskısı veya sohbet uzunluğu kasıtlı tetiklenmez. Gerçek yanıt bitişi algılanmıyorsa görünür hata kodunu kaydet; otomatik tekrar yok.

## 4. Ortak performans ölçümü

T10.md protokolü: aynı Windows/Edge, aynı test profili ve sekmeler, önce uzantı devre dışı sonra açık; boşta ve aktif 60 sn. Edge tarayıcı görev yöneticisinde uzantı/worker ve renderer ayrımı mümkünse ayrı CPU ve memory footprint; paylaşılan süreç sınırı not edilir. Sıcak/soğuk UI açılışı ve ayar/komut tepki süresi için 3 ölçüm medyanı. Koruma ve devir açık/kapalı eşdeğer senaryolar. Eski sürümle ölçülemeyen kıyas için kazanç iddia edilmez. Otomatik canlı mod kapalı olduğu için aktif otomatik kaynak ölçümü NOT_TESTED. Gerekli olmayan uzun kıyas tekrarlanmaz.

## 5. Tek kanıt kaydı (kullanıcıdan yalnız özet)

```text
RC kaynak:
ZIP SHA-256:
Edge sürüm:
Windows sürüm:
DPI/monitör:
F01: PASS / FAIL / NOT_TESTED / BLOCKED – not
F02:
F03:
F04:
F05:
F06: başlangıç / bitiş / gerçek süre / gerçek uyku veya simülasyon
F07: izinli yol teyidi / gözlenen gönderim sayısı / sayaç / son durum
F08: BLOCKED (mevcut sürüm)
CPU/RAM: kapalı/açık, idle/active, süreç ve süre
UI: soğuk/sıcak süre, medyan
Varsa hata: teknik kod, adım, beklenen/gözlenen (anonim)
```

Gerekirse yalnız maskelenmiş ekran görüntüsü veya **Teknik tanılama** dışa aktarımı; sohbet metni, kişisel başlık, URL, hesap, token, ayar yedeği gönderilmez. Tanılamayı kullanıcı yerel inceleyip temizleyebilir. Çıkan hata yeni bir sürüm gerektirirse kaynak/hash değişir ve yalnız etkilenen saha kanıtı tekrar edilir.

## 6. Geri dönüş

Önce Tümünü durdur; varsa bekleyen devri iptal et ve durdur; güç tercihini kapat, koruma bırakma durumunu kontrol et, kullanıcı eklediği site istisnasını kaldırabilir. Yerel yedekleme JSON tercih/komutları içerir; aktif oturum/checkpoint/izin yetkisi yedekten yeniden arm olmaz, mevcut checkpoint geri yükleme ile ezilmez. Lite'ı devre dışı bırak veya kaldır, gerekli ise eski bağımsız sürüm/profiline dön; şema geri dönüşünde önceki sürümün yeni çalışma kayıtlarını okuyabileceği varsayılmaz. Belirsiz dış gönderim/devirde önce gerçek sohbeti elle incele, mükerrer gönderme/sohbet oluşturma yok. Eski 5.3.0 yedeği Lite yedeği olarak kullanılmaz.

**Durum:** ön hazırlık tamam; açık kullanıcı RC kararı, T11 gerçek paket ve canlı uygunluk/saha bekliyor. RELEASE_READY=false.
