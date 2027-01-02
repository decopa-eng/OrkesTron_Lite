# AUD-04 — Yedek hatalarının yerelleştirilmiş açıklaması

02.01.2027 · başlangıç `3d020d2bb603a1616dc9853c8f9df8b2503c759b`.

Kök neden: popup errors eşlemesinde yedek boyutu, JSON/sürüm, kayıt biçimi ve onay hataları yoktu; dosya okuma reddi de değişken tarayıcı hata metni olarak genel hataya düşüyordu. Kullanıcı teknik ayrıntıyı açmadan nedenini ve sonraki güvenli adımı göremiyordu.

Düzeltme: altı TR/EN hata eşlemesi; dosya okuma reddine yerel BACKUP_READ_FAILED kodu. Önceki metin korunur ve önceki onay iptal edilmiş kalır. Mevcut IPC hata kodları, depolama, schema, yetki ve sağlayıcı davranışı değişmez.

Mevcut Chromium fixture içinde EN geçersiz JSON, TR boyut, okunamayan dosya, desteklenmeyen sürüm ve geçerli önizlemeye dönüş kontrolleri eklendi. Bu adayın CI sonucu henüz doğrulanmadı; yeni yerel runtime testi iddiası yok. Gerçek Edge saha kabulü değildir.

Yedek dosyası CI: kaynak 3d020d2bb603a1616dc9853c8f9df8b2503c759b, run 53291260009 job 165035993025 SUCCESS, 244/244, fail/skip 0; UI browser fixture, performans, paketleme ve R09 kapsamı SUCCESS.

19/42 REVIEWED, 9/42 PARTIAL, 14/42 OPEN. RC.6 saha dağıtımı, 35/73 AC, 7/12 paket değişmedi. RELEASE_READY=false.

**CI:** Yedek hata görünürlüğü CI: kaynak 2962635696729dcbe1a4658b576e3ec38ba8e76e, run 53291752369 job 165037541561 SUCCESS, 244/244, fail/skip 0; Chromium UI, performans, paketleme, R09 SUCCESS (19 eşit, 16 pinli).
