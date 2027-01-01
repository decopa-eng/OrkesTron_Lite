# R07 — T07-14/15 politika ve master oturum veri temeli

2027-01-01 · OLP-001-R07 · test edilen kaynak `9d6b08691e08e8cc19a1e3fc58502dd0e273bc96`.

| Kabul | Sonuç |
|---|---|
| T03-04 | PASS — v1/v2 strict migration, önceki v1 ve ayrı v2 doğrulanmış yedek, kesinti/gelecek şema koruması; v3 rollback sınırı belgeli |
| T03-05 | PASS — devir tercihi kopyalanır/sıfırlanır, mevcut master/segment ve aktif snapshot değişmez |
| T03-06 | PASS — backup v2 yalnız tercih/komut, v1 uyumlu strict import, segment/işlem yetkisi dışarıda, mevcut checkpoint korunur |
| T03-01/02/03 ve T06 | IN_PROGRESS — temel şema, master kimliği/sayaç/segment ve fixture mevcut, gerçek devir rezervasyonu/commit/recovery henüz yok |
| T07-14/15 | IN_PROGRESS — saf politika ve veri temeli doğrulandı; etkin süre/uzunluk sinyalinin gerçek bağlantısı ve çoklu segment transferi açık |

## Gerçekleştirilen çalışma

- Settings schema v3 ve backup format v2. Geçerli v1/v2 eski alanlar strict kontrol edilerek varsayılan kapalı rollover tercihi eklenir. v1 `ol.settings.migration-backup`, v2 `ol.settings.migration-backup.v2` ayrı; önceki yedek ezilmez. Mevcut revision, count, session ID/text/phase/pending, ayarlar ve eski session'sız checkpoint korunur. Bir master ID iki checkpoint'te reddedilir. Restart mevcut güvenli duruş kurallarını kullanır. Eski sürüm v3 okuyamaz; geri dönüş yalnız doğrulanmış eski yedekle, yeni şemadaki sonradan yapılan ilerlemeyi kaybetme riski açıkça belirtilerek, kullanıcı kontrollü yapılır.
- Tek mevcut session ID master ID, tek count toplam sayaç, segment `{index,startCount,activeMs}`; segmentCount=count-startCount, remaining=limit-count. Yeni veri şeması ikinci sayaç motoru değildir. Henüz gerçek aktarım yok. Eski saveCheckpoint yöntemi mevcut extended master kaydını ezemez.
- Rollover policy: default kapalı, uzunluk açık, tur 10 ve süre 21600 saniye öneri, onaylı. OR, stop/kota/belirsizlik/kimlik/izin/taslak/toplam tamamlanma, eşzamanlı tetik tek karar, sıfır ilerleme koruması. BigInt ile güvenli tam sayı sınırında kesin sohbet/devir/son tur tahmini. Saf aktif süre hesabı yalnız art arda doğrulanmış etkin aynı bağda, en çok 5 sn gözlem boşluğu, saat sapması/uyku/pause hariç. Bu hesap gerçek etkin süre gözlemine henüz bağlanmadı; tüm canlı limit türleri ve zaman tetikleri etkin değildir. Fixture turn eşiği mevcut doğrulanmış toplam üzerinden yeni rezervasyonu reddeder.
- Nested ayar snapshot karşılaştırması canonical validation ile düzeltildi; batch aynı içeriği farklı nesne olduğu için yanlış reddetmez. İçe aktarılan etkin ancak kullanılamayan rollover tercihi açıkça gösterilir, start/resume hazır gösterilmez; kullanıcı seçili sohbetin sonraki başlangıç tercihini kapatabilir, mevcut snapshot değişmez. Kopya açıklaması devir tercihini içerir. Yeni izin veya bağımlılık yok.
- Üretimde R07 etkin start/resume henüz `ROLLOVER_UNAVAILABLE`; yalnız sentetik capability yerel sözleşmeyi çalıştırır. Manuel ve otomatik gerçek devir controller/aday/bağlam/transfer bağlantısı sonraki geliştirme. Herhangi bir gerçek ChatGPT gönderimi/sohbet oluşturma yapılmadı. Kullanım kotası aşılmaz.

## CI ve gerçek kusur düzeltmeleri

1. [CI #27](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53194698758), kaynak 1284c7b332a19ad70db8e027f817d806a35ae428: Node 86/86, Chromium DOM ve performans/ZIP PASS.
2. [CI #28](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53195384660), kaynak 4056db17e0eea2586cd3a25310420f2418a78204: 89/89 Node PASS; yeni DOM senaryosu FAIL, fixture storage doğrudan mutasyonda native storage.onChanged emit etmiyor. Arayüz kontrolü gözlenmedi; kalan adımlar skipped. Kök neden fixture'ın dış değişimden sonra yenileme yapmaması; gerçek üretim storage listener değiştirilmedi. Teste mevcut açık refresh eylemi eklendi, doğrulama şartı gevşetilmedi.
3. [CI #29](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53195531663), kaynak `9d6b08691e08e8cc19a1e3fc58502dd0e273bc96`, job 164730545139: completed/success, standart ücretsiz Ubuntu runner, Node **89/89 PASS**, 0 fail, 0 skip; gerçek Chromium DOM + yerel fixture PASS, performans/ZIP success. Önceki 80 test korundu, 9 yeni grup.

Son performans referansı: Linux x64 Node v24.24.0, 100 STOPPED checkpoint ve 30 listede 30 okuma; ortalama 1.841 ms (önceki CI #26 1.215 ms, tek koşuda artış gözlendi; T10'da eşdeğer ölçüm ve darboğaz incelemesi), 501 ms idle CPU 1.173 ms, RSS 53,764,096→62,410,752 bayt. 1/2/10 aktif sentetik hedef 30 liste/deadline toplam 1.790/2.092/8.803 ms. Gerçek Edge ölçümü değil. Deterministik test ZIP 34 dosya, 66,827 bayt, SHA-256 da6d59bbb24215778453a5465ce1d672208ff7622c27dc19b91b2eddfda768a0; dağıtım RC değil.

R07 toplam 19/73 kesin AC, 4/12 paket. T03 3/6. Etkilenen kabul ileride yeni transfer şeması değişirse yeniden alınır. T07-03/04 ve canlı devir uygunluğu açık; gerçek Edge saha yok. RELEASE_READY=false.
