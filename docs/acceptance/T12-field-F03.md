# T12 — F03 görünüm saha kanıtı

2027-01-02 Türkiye saati · OLP-001-R07 · teslim edilen 0.0.1-dev-rc.1 (kaynak a139cb9c8bb914001f5d684843e90d747c1bb574; beklenen ZIP SHA-256 30169427e2d341ef9bc355b25ff2c2425bc9e435e83bc836bb028dc69978b956). Cihazda ölçülmüş hash ve sürüm/DPI değerleri ayrıca bildirilmedi.

Kullanıcı “F03 görünüm testindeki altı kontrolün tamamı başarılı.” diye bildirdi.

| Kontrol | Kullanıcı saha sonucu |
|---|---|
| İngilizce ve Türkçeye geri dönüş | PASS |
| Açık/koyu tema | PASS |
| Yazı boyutu değişimi | PASS |
| Kompakt görünüm aç/kapat | PASS |
| Kontrol merkezi kapat/aç, ayarlar kalıcı | PASS |
| Yan panel ve ayrı sayfa görünümü | PASS |

T09-01 PASS: önceki T09 I kanıtı (aynı UI ve state/alternatif giriş, dar/geniş fixture), #55 regresyonu ve F01 native panel ekran görüntüleri ile F03 iki görünüm teyidi birlikte. Gerçek dar panel görüntüsünde önceki UX iyileştirme adayları devam eder. T09-04/05 ve T12-01 IN_PROGRESS: kullanıcı 6/6 görünüm adımını tamamladı; tüm hata/devir çevirileri, sistem tema, gerçek OS DPI 100/150/200%, çoklu monitör ve klavye/kontrast/işlem sayısı ayrıca raporlanmadı. Bu yüzden geniş F03 protokolünün kalan alt şartları kapatılmadı. Kaynak ve RC değişmedi; CI tekrar edilmedi. Sıradaki F04 kullanıcı kontrollü manuel devir. 37/73 kesin AC, 7/12 paket; RELEASE_READY=false.
