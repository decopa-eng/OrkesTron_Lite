# T07 — 5.3.0 referansı ve sekme yaşam döngüsü

2027-01-01 · kaynak commit `a0cf259911c6e7f2ee29824259d075e2aaf9632e` · referans Orkestron 5.3.0 `3367046f44fe533a1baa692f66c4a0f67d1e980b`.

## İnceleme
Referans `content.js`: periyodik tick, Date.now mutlak deadline, generation/assistant turn metadata, countdown, waiting_start ve hydrate. Aynı sohbet yeniden açılırken kaydedilmiş deadline tekrar kullanılabiliyor. Tarayıcı arka plan zamanlayıcısını yavaşlattığında veya sekmeyi dondurduğunda eski gözlem ile güncel kontrol durumu ayrılmalıdır. Kullanıcının gerçek hata nedeni saha logu olmadan kesinleştirilmedi.

## Düzeltmeler
- Native tab metadata frozen/discarded ayrı TAB_SUSPENDED, pending/loading hedef olarak kullanılamaz. Eylem yetkisi URL ipucuyla kurulmaz. Sağlıklı eşdeğer görünüm kalmazsa mevcut yerel session READY/WAITING -> PAUSED, sayaç korunur; in-flight belirsizse müdahale. Uyanışta açık resume gerekir. Diğer sağlıklı eşdeğer sekme korunur.
- Özgün saf continuation-lifecycle guard 5.3.0 davranış dizisini temel alır. İlk 5 sn üzeri gözlem boşluğunda/eski hazır kararda deadline iptal; 75 sn'ye kadar yavaş cadence yeni ardışık gözlemlerle ilerleyebilir; daha uzun boşluk ve saat uyumsuzluğu yeniden gözlem gerektirir. 1.5 sn sabitlik, tam kullanıcı gecikmesi, rezervasyonda yeni anlık gözlem, 60 sn yanıt başlangıç süresi. Belirsiz işlem otomatik tekrarlanmaz. Eşikler yerel test kararı; gerçek tarayıcıda henüz ölçülmedi.
- 1 dakika, 1 saat, 24 saat sentetik gözlem kesintisi; 1 dakika aralıklı yavaş örnekleme, yeniden generation, bilinmeyen/uygunsuz kontrol, saat kayması, mükerrer rezervasyon, yanıt başlamama, donma/uyku/yükleme, sağlıklı duplicate ve sayaç koruma testleri.
- Yeni çalışma zamanı bağımlılığı/izin yok; tarayıcı enerji tasarrufu veya kullanım limitlerini değiştirme yok. Özel kaynak kodu kopyalanmadı. Guard saf modül, canlı provider kontrolü veya gönderime bağlı değildir. 5.3.0'ın canlı işlevlerinin Lite'a aktarımı tamamlanmadı.

## CI
[Foundation CI #19](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53187655075): 56/56 PASS; ilk kaynak 5a15ee930242d6f16347bdc59c38b206c75913aa.
[Foundation CI #20](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53188011422) · job 164706654438 · standard ücretsiz Ubuntu runner · npm test 59/59 PASS, 0 fail, 0 skip, Chromium T08/T09/T10 DOM integration PASS, Node performans ve paket referans adımı success. Önceki 51 test korundu, 8 yeni grup. Gerçek Edge uzun süre arka plan veya gerçek ChatGPT gönderimi test edilmedi.

T07-03/04 BLOCKED, T07-01/02 saha açık, T07-05 önceki yerel PASS regresyonla korunur. T11 ertelendi; RELEASE_READY=false.
