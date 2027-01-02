# FIELD-RC5-02 — Proje sohbeti yenileme sonrası müdahale

Durum: **LOCAL_FIX_CI_PASS — AUD-03/AUD-04 / D01-D03-UI-F01; gerçek saha OPEN**. Kullanıcı bildirimi 02.01.2027, RC.5. Sabit dağıtım kaynak `0f038c66374df9369d1f5d351249b83ce5b3cc77`. Ekran görüntüsü 490×628; gizlilik için sohbet başlığı ve görüntü depoya aktarılmadı.

## Kanıt ve ayrım
- Gerçek görüntü: araç çubuğu popup okunabilir, tek proje sohbeti INTERVENTION_REQUIRED (“Müdahale gerekiyor”), 0/20. Kullanıcı sohbet sekmesini yenilediğinde düzelmediğini bildirdi. Görüntü teknik reason veya olay geçmişini göstermiyor.
- Kod: tabs.tabMetadata loading/pending navigation sırasında identity=null, hintKey yalnız ipucu; chat-targets.reconcile aktif kaydı verified row yoksa UNKNOWN_STATE/TAB_CLOSED/IDENTITY_CHANGED ile durdurabilir; sessions.disrupt müdahaleyi kalıcı tutar. Yeniden keşif önceki müdahaleyi otomatik açmaz. Popup detayında reason var, listede yok; mevcut bazı reason açıklamaları yalnız yenilemeyi öneriyor, bu ise kalıcı müdahalede yeterli olmayabilir.
- Yerel Node v22.16.0, RC.5 iç ZIP, sentetik tek proje sohbeti: start READY 0/20; status=loading onTabChanged -> INTERVENTION_REQUIRED UNKNOWN_STATE 0; status=complete onTabChanged + list -> INTERVENTION_REQUIRED 0; prepare INVALID_TRANSITION; açık dismiss -> STOPPED, count=0. Bu yeniden üretim gerçek kullanıcı oturumunun kesin nedenini kanıtlamaz.

## İlk yerel düzeltme ve sınırları

RC.5 iç ZIP üzerinde 4 hedefli Node v22.16.0 testi: önce 3 PASS/1 FAIL, değişiklikten sonra 4/4 PASS, fail/skip 0. Test `tests/field-rc5-02-reload.test.js`.

- Yalnız previously verified aynı tab/window/origin/UUID/proje kapsamı, loading, farklı pending URL yok, manual READY ve halted değil ise mevcut RESTART_REQUIRES_USER nedeni ile durable PAUSED; hint yalnız yetki azaltmak için, public row'a aktarılmaz ve native resolve hala reddeder. Write anında mode/phase tekrar kontrol edilir. Tam yükleme ve açık kullanıcı resume ile mevcut verified scope/identity denetimi geçmeden READY olmaz. Sayaç, master, metin, ayarlar değişmez. Yeni reason/schema/izin yok.
- Farklı scope/window/pending navigation ve belirsiz in-flight teslim önceki müdahale yolunu korur. Geçerli duplicate view ve mevcut offline/permission/stop sözleşmeleri değişmedi; birleşik CI bunları yeniden doğrulayacak.
- UI listesinde kayıtlı reason, detayda yenilemenin müdahaleyi kaldırmayacağı ve açık inceleme/terk etme açıklaması TR/EN. UI değişikliği yerel Node servis testinin kapsamı değil; browser CI bekliyor.
- Kullanıcının RC.5 kaydı otomatik açılmaz; gerçek reason bilinmediğinden saha açık. Önceki iki CI 53260334175 ve 53261177491 iptal; yeni bütünleşik CI gerekli. Son tam CI 53260016005 (204/204).

## Birleşik CI ve aday

Kaynak `210fdb670af50c53b433b5f3144c031132c0ea0b`, CI 53282483190 / job 165008148425 SUCCESS, 214/214, fail/skip 0. Önceki reload testleri ve güvenli duruş regresyonları geçti; DOM/a11y/perf/ZIP adımları SUCCESS. Gerçek Edge nedeni henüz doğrulanmadı. RC.6 sabit paketleme 53282976160 SUCCESS; gerçek artifact 18459518950 dış/iç hash/CRC doğrulandı. [Kurulum](../INSTALL-DEV-RC6.md); saha kabulü açık.

## İnceleme ve kabul

Sonraki adayın [R01–R05 hedefli saha protokolü](../acceptance/FIELD-RC5-02-NEXT-CANDIDATE.md) hazır. Aday kaynak 94eecdf, CI 53281305521 iptal edildi; [AUD-CI-01](AUD-CI-01.md) kök neden düzeltmesi sonrası yeni CI ve dağıtım gerekli, gerçek kabul henüz yok.
1. AUD-03: aynı doğrulanmış sohbet/proje için geçici reload, loading→complete ve aynı/başka kapsam ayrımını, bağlantı/izin kaybı ile worker restart yollarını native metadata sentetik fixture ve gerçek manuel saha üzerinden incele. Gerçek sebep kodunu oturum detayından kaydet; gereksiz terminal müdahale ile doğru güvenli duruş ayrılmalı.
2. AUD-04: oturum satırı/detayında müdahale gerekçesini ve durumun ne anlama geldiğini görünür ve TR/EN anlaşılır kıl; uygulanabilir açık kurtarma/dismiss adımı açıklanmalı. Gerçekten belirsiz önceki teslim sonucu kullanıcı incelemeden kaybedilmemeli.
3. Yeni yerel testler: aynı proje reload, yanlış proje/kimlik, duplicate, offline/permission revoke, pending evidence, durdurma ve explicit recovery; count ve master snapshot korunur. Otomatik gönderim/otomatik resume, quota/unknown atlatma veya güvenlik kontrolü gevşetme yok.
4. Gerçek Edge RC.5 ve düzeltilmiş sonraki aday için native popup/manuel senaryo sonuçları ayrı. Popup genişliği görüntüde düzelmiş görünüyor, tüm UI-F01 kabulü değildir. Kullanıcı teknik reason veya sonraki gerçek saha kanıtı gelmeden kesin teşhis/PASS verilmez.

RELEASE_READY=false.
