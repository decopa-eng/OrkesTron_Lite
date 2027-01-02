# AUD-03 — Eksik sekme metadata ve bırakma yükümlülüğü 05

02.01.2027 · önceki HEAD `42aec66bcadcca160300a967f8fd5f68f5fd8d96` · CI 53285651351 SUCCESS (224/224). T07-06/T10.

**AUD-03-08:** releaseLease, geçici olarak URL bilgisi olmayan native tab nesnesini gerçek farklı kimlik ile aynı işlem yoluna sokuyor. Uyarı verirken mevcut bırakma yükümlülüğünü siliyor; metadata geri geldiğinde önceki sahip olunan autoDiscardable=false özelliğini geri alma olanağı kayboluyor.

Düzeltme sadece aynı tab ID, incognito değil, pendingUrl yok, URL undefined/null/boş iken yükümlülüğü korur. Bu yol yeni aktif binding veya native mutasyon yaratmaz. Mevcut eşleşme ve önce/sonra doğrulama ile yalnız eski koruma kaldırılır. Bilinen farklı URL'de eski kaydı temizleme ve açık tabRemoved olayında yükümlülüğü kaldırma korunur. Bilinmeyen identity yetki değildir.

Yerel Node v22.16.0, RC.6 ZIP üzerine AUD-03-07 patch uygulanıp mevcut protection.js SHA-256 0638fd330b8683b76e8d9b946688b66257350279c175784cf3320d24bb1aa584 ile eşleşme doğrulandı. `node --test --test-timeout=10000 tests/aud03-release-metadata.test.js`: önce 1/3 PASS, 2 FAIL (eksik URL lease kaybı), sonra 3/3 PASS, fail/skip 0. Yeni SHA-256 62b8b214c6c9299fa0438bd4862889cf8dff092e99c522040a49d745534b0fb2, git blob 58af37e86d0e16e8d828e7bb7beadd870aee27c3. Scope pin güncellendi.

İnceleme: releaseLease, same, warn, writeLease, reconcile ve tabRemoved. Bilinen farklı URL testinde başka sekme mutasyonu yok ve eski URL geri geldiğinde bırakma tekrar denenmiyor. Gerçek Edge olayı kanıtı değil; sentetik native fixture. Yeni izin, depolama şekli, otomasyon ya da koruma etkinleştirmesi yok. Tam CI 53286162183 job 165019996443 SUCCESS, 227/227, fail/skip 0, tüm CI kapıları PASS. Gerçek saha açık; protection servisinin bütün yolları kapatılmış sayılmadı. RELEASE_READY=false.
