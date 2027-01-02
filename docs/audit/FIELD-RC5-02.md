# FIELD-RC5-02 — Proje sohbeti yenileme sonrası müdahale

Durum: **OPEN — öncelikli AUD-03/AUD-04 / D01-D03-UI-F01**. Kullanıcı bildirimi 02.01.2027, RC.5. Sabit dağıtım kaynak `0f038c66374df9369d1f5d351249b83ce5b3cc77`. Ekran görüntüsü 490×628; gizlilik için sohbet başlığı ve görüntü depoya aktarılmadı.

## Kanıt ve ayrım
- Gerçek görüntü: araç çubuğu popup okunabilir, tek proje sohbeti INTERVENTION_REQUIRED (“Müdahale gerekiyor”), 0/20. Kullanıcı sohbet sekmesini yenilediğinde düzelmediğini bildirdi. Görüntü teknik reason veya olay geçmişini göstermiyor.
- Kod: tabs.tabMetadata loading/pending navigation sırasında identity=null, hintKey yalnız ipucu; chat-targets.reconcile aktif kaydı verified row yoksa UNKNOWN_STATE/TAB_CLOSED/IDENTITY_CHANGED ile durdurabilir; sessions.disrupt müdahaleyi kalıcı tutar. Yeniden keşif önceki müdahaleyi otomatik açmaz. Popup detayında reason var, listede yok; mevcut bazı reason açıklamaları yalnız yenilemeyi öneriyor, bu ise kalıcı müdahalede yeterli olmayabilir.
- Yerel Node v22.16.0, RC.5 iç ZIP, sentetik tek proje sohbeti: start READY 0/20; status=loading onTabChanged -> INTERVENTION_REQUIRED UNKNOWN_STATE 0; status=complete onTabChanged + list -> INTERVENTION_REQUIRED 0; prepare INVALID_TRANSITION; açık dismiss -> STOPPED, count=0. Bu yeniden üretim gerçek kullanıcı oturumunun kesin nedenini kanıtlamaz.

## İnceleme ve kabul
1. AUD-03: aynı doğrulanmış sohbet/proje için geçici reload, loading→complete ve aynı/başka kapsam ayrımını, bağlantı/izin kaybı ile worker restart yollarını native metadata sentetik fixture ve gerçek manuel saha üzerinden incele. Gerçek sebep kodunu oturum detayından kaydet; gereksiz terminal müdahale ile doğru güvenli duruş ayrılmalı.
2. AUD-04: oturum satırı/detayında müdahale gerekçesini ve durumun ne anlama geldiğini görünür ve TR/EN anlaşılır kıl; uygulanabilir açık kurtarma/dismiss adımı açıklanmalı. Gerçekten belirsiz önceki teslim sonucu kullanıcı incelemeden kaybedilmemeli.
3. Yeni yerel testler: aynı proje reload, yanlış proje/kimlik, duplicate, offline/permission revoke, pending evidence, durdurma ve explicit recovery; count ve master snapshot korunur. Otomatik gönderim/otomatik resume, quota/unknown atlatma veya güvenlik kontrolü gevşetme yok.
4. Gerçek Edge RC.5 ve düzeltilmiş sonraki aday için native popup/manuel senaryo sonuçları ayrı. Popup genişliği görüntüde düzelmiş görünüyor, tüm UI-F01 kabulü değildir. Kullanıcı teknik reason veya sonraki gerçek saha kanıtı gelmeden kesin teşhis/PASS verilmez.

RELEASE_READY=false.
