# AUD-03 — Güç korumasında izin reddi ve bırakma 04

02.01.2027 · önceki HEAD `751403aa21e1630dcf340cdc632b554950dca79a` · CI 53285132700 SUCCESS (222/222). T07-07/T10.

**AUD-03-07:** setEnabled(true) ve hasPower=false erken dönüşü, önceden held=true olan isteği bırakmıyor ve önceki enabled=true kalıcı tercihini uzlaştırmıyor. UNAVAILABLE dönüşü olası bırakma arızasını da maskeleyebiliyor. Aynı mevcut powerBlocked çiti altında reconcile çağrılır; durable opt-out, releasePower ve RELEASE_UNVERIFIED sözleşmeleri korunur. Yalnız OFF sonucuna UNAVAILABLE etiketi verilir. Yeni power request veya otomatik etkinleştirme yok.

RC.6 iç ZIP SHA-256 740a01a92fd85206beafadaedde3acb1f665ed6110f020cfb4342cbf4a333437; protection.js blob 9b369a94239632261577bdc3d8b4045be5970b9d HEAD ile eşit. Yerel Node v22.16.0 `node --test --test-timeout=10000 tests/aud03-protection.test.js`: önce 0/2 PASS (son çağrı system ve RELEASE_UNVERIFIED yerine UNAVAILABLE), sonra 2/2 PASS, fail/skip 0. Yeni SHA-256 0638fd330b8683b76e8d9b946688b66257350279c175784cf3320d24bb1aa584, git blob 2f2547d97bb4c6288fafb4ee2221cd9f528d3af8. Scope pin eklendi.

İncelenen yol: setEnabled, powerRevision/powerBlocked, hasPower, persist, reconcile, releasePower, guarded, snapshot; mevcut izin/opt-out testleri okundu. İlk senaryoda mevcut istek aynı işlemde bırakılır ve tercih false doğrulanır. İkinci senaryoda release failure açık kalır ve sonraki olağan sync başarılı bırakmayı doğrular; yeni system request yok. Bütün protection fonksiyonları incelenmiş sayılmıyor. Sentetik native fixture, gerçek Edge/OS hatası kanıtı değil. Tam CI 53285651351 job 165018338714 SUCCESS, 224/224, fail/skip 0, tüm CI kapıları PASS. Gerçek saha açık. RELEASE_READY=false.
