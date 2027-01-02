# AUD-04 — Seçili durdurma sonuç görünürlüğü

02.01.2027 · başlangıç `61bf70f12d06c48f88b1a2a9284cc556db2e6603`.

Kök neden: selected stop IPC envelope ok:true dönebilir, ancak istenen bir kayıt bulunmayabilir veya INTERVENTION_REQUIRED kalabilir. Popup zaten STOPPED/COMPLETE dışındaki sonucu başarısız gösterir; background aynı zarfı tam başarı sayarak eski fault'u temizleyebiliyordu.

Düzeltme: operationOutcome yalnız selected stop için istenen anahtarları mevcut sonuçlarla eşleştirir, eksik veya müdahale gerektiren durumlarda mevcut hata temizlenmez. Yinelenen anahtarlar tekilleştirilir. IPC yanıtı ve gerçek durdurma, emergency stop, izinler ve sağlayıcı yürütmesi değişmez. Hata kodları mevcut allowlist'lere gider; yeni bildirim yetkisi yok.

İzole V8 eski/yeni gerçek sınıflandırıcı 4/8 → 8/8 PASS, sözdizimi PASS. İki Node regresyonu eklendi; yeni CI açık. Son CI 53296269963 255/255 PASS. R09 mevcut iki pin güncellendi; 18 pin sayısı sabit. 30/42 REVIEWED, 5 PARTIAL, 7 OPEN; 35/73 AC, 7/12 paket ve RC.6 değişmedi. RELEASE_READY=false.

**CI:** Seçili stop CI: kaynak b0aa04632ed845789eb6970a231a4f2beef549b4 / run 53297109827 / job 165054341169 SUCCESS, Node 257/257, fail/skip 0; Chromium, performans, paketleme ve R09 SUCCESS (17 eşit, 18 pinli).
