# T07-12 — Canlı native çağrı zaman aşımı ve kesin iptal

OLP-001-R07 · 2027-01-02 Türkiye saati · kaynak `564ba1227f9a3f65423135bbd0656c45de6cb3fc`.

## Kusur ve düzeltme

- Önceki absolute operation/proof deadline kontrolü, native Promise hiç sonuçlanmadığında çalışamıyordu. Canlı izin, metadata, injection ve aktif gözlem beklemesi için çağrı başına 5 sn üst sınır; timeout ticket'ı iptal eder. Abort ile bekleyen sonuç bırakılır, geç sonuç tüketilmez veya yeniden denenmez. Cleanup ayrı bounded best-effort ve belge TTL korunur. Tarayıcı API çağrısının fiziksel iptali garanti edilmez; native grant ve exact operation kontrolü geç sonuçlara yeni gönderim yetkisi vermez. Storage işlemleri bu native timeout kapsamında değildir.
- Exact stop/pause artık aynı master kimliğine bağlıdır; eski master'a yönelik komut yeni master'ın canlı işlemini iptal etmez. Seçili/global stop kapsamı korunur.
- Background grant'in yanı sıra belge içinde de 5 sn ve en çok 2 sn saat sapması kontrol edilir; final click öncesi tekrar doğrulanır. Gecikmiş grant yanıtı eski yetkiyi uzatmaz. Native observation döndükten sonra absolute/proof deadline tekrar değerlendirilir. Önceden yapılmış tıklamanın geri alınması garanti edilmez; belirsiz durumda sayaç artırılmaz ve tekrar gönderim yok.
- Mevcut tek onaylı gönderim, 10 dk toplam operation sınırı, belge/sohbet kimliği, durable rezervasyon ve tamamlanma kanıtı değişmedi. Yeni izin veya bağımlılık yok. Gözetimsiz otomatik devam/devir eklenmedi.

## Doğrulama

[Foundation CI #53](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53214500938), job 164790704142, 140/140 Node PASS, 0 fail, 0 skip; Chromium DOM, performans ve ZIP PASS. Önceki 137 Node grup korunur; üç yeni grup takılan observation ve late result, exact cancellation/stale master, takılan submit/late grant. Chromium gerçek DOM fixture gecikmiş document grant ile click yapılmadığını doğrular; mevcut textarea, contenteditable, kısa yanıt, draft ve UI akışı korunur. Native transport ve ChatGPT DOM sentetik; gerçek Edge/ChatGPT saha kanıtı değil.

Test ZIP 37 dosya, 259914 kaynak bayt, 88494 ZIP bayt, SHA-256 a6f7a914aca369c9e065542350fe16019594191ac54f69cfe2dc0714b2dfcf30. Dağıtım RC değil. Linux Node v24.24.0 100 STOPPED/30 liste: 30 okuma, ortalama 1.553 ms; idle 501 ms/CPU 1.034 ms. Gerçek Edge/OS CPU/RAM ölçümü değildir.

T07-08/09/10/12 IN_PROGRESS; T07-03/04 BLOCKED, gerçek saha ve izinli mekanizma uygunluğu açık. 32/73 kesin AC, 6/12 paket. RELEASE_READY=false.
