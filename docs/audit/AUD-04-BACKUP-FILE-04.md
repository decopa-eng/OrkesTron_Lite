# AUD-04 — Yedek dosyası değişiminde eski onayın iptali

02.01.2027 · başlangıç `ebd3888b5d232d7822642d1d104bf07cc563d0e4`.

Kök neden: popup.js backup-file change handler eski backupToken/backupText ve özetini ancak başarılı file.text() sonrasında geçersiz kılıyordu. Yeni dosya 512 KiB sınırını aşınca veya okunamadığında önceki onay ve eski içerik kullanılabilir kalıyordu. Kullanıcı yeni seçimden sonra farkında olmadan eski yedeği uygulayabilirdi. Yerel UI yetkilendirmesi kusuru; depolama, IPC, sağlayıcı yetkisi veya oturum kayıtları değiştirilmedi.

Düzeltme: dosya varsa invalidateBackup() boyut kontrolü ve ilk await öncesine alındı. Okunamayan dosyada önceki metin görünür ve korunur, ancak eski uygulama onayı/özet kaldırılır; kullanıcı tekrar açık önizleme yapmadan uygulayamaz. Başarılı yeni dosya okuma da yeni önizleme gerektirir. Dosya seçilmemişse mevcut davranış değişmez.

Node v22.16.0, mevcut ve aday handler satırlarının birebir metniyle izole stub regresyonu: önce 1/3 PASS, 2 FAIL; sonra 3/3 PASS. Oversize, reddedilen async read (await öncesi iptal), geçerli dosya. Bu yerel handler testi tam tarayıcı veya depolama entegrasyon kanıtı değildir. Gerçek Chromium fixture tests/fixtures/ui-browser.js içinde üç dosya değiştirme senaryosu eklendi; bütünleşik CI henüz açık. Native Edge saha NOT_TESTED.

Ek arayüz incelemesi: 335 locale EN anahtarı; duplicate 0; düz literal t("...") çağrıları ve statik HTML text/placeholder/aria-label eşleme taramasında eksik 0 (marka metni hariç). Bu tarama dinamik tüm çeviri yollarının nihai kabulü değildir; locale/popup kapsam durumu PARTIAL korunur. HTML/CSS tam davranış incelemesi ve IPC açık.

RC.6 saha paketi değişmedi; 19/42 REVIEWED, 9/42 PARTIAL, 14/42 OPEN; 35/73 ürün AC, 7/12 paket. RELEASE_READY=false.

**CI:** Yedek dosyası CI: kaynak 3d020d2bb603a1616dc9853c8f9df8b2503c759b, run 53291260009 job 165035993025 SUCCESS, 244/244, fail/skip 0; UI browser fixture, performans, paketleme ve R09 kapsamı SUCCESS.
