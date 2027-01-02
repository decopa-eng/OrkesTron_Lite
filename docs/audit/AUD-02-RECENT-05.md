# AUD-02 — Komut geçmişi bütünlüğü 05

02.01.2027 · önceki HEAD `a7b22725d08c116614758099f86cd4125cdab7b9` · CI 53286846603 SUCCESS (230/230). T04-03/04.

**Bulgu:** command-library.prepare, saklanan recent dizisini mevcut komutlara göre filtrelemeden 20 kayıt sınırını uyguluyordu. 18 eksik custom ID ve 2 mevcut komut içeren eski yedek biçimindeki yerel veriyle yeni OP-01 hazırlaması, kullanıcıya görünür OP-03 kaydını düşürüyor. Mevcut listCommands.recent doğrulanmış görünür listeyi sunuyor. Yalnız açık prepare işleminde bu liste kullanılarak eksik referanslar sınır uygulanmadan çıkarılır. Geçerli 20 kayıt sınırı, MRU/dedup, favori ve checkpoint korunur. Hazırlama gönderim değildir.

Gerçek yerel Node v22.16.0, RC.6 iç ZIP'ten açılan command-library.js SHA-256 4e5aa99d9b823d1702e4c19abf5f47244effd62f501947cc56644a19d84e69eb mevcut HEAD scope pin ile eşit. `node --test --test-timeout=10000 tests/aud02-recent.test.js`: önce 1/2 PASS (OP-03 kaybı), sonra 2/2 PASS, fail/skip 0. Yeni SHA-256 1b6f61b79041a15845cd02d40cc4491872a4e027b963c1e33741b7aadc57b6e8. Scope pin güncellendi. İlgili library/list/preview/prepare ve schema referans sözleşmeleri okundu. Tüm fonksiyon/AC kapsam defteri tamamlanmadı. Yeni CI ve gerçek saha açık. Yeni izin, bağımlılık, sağlayıcı etkileşimi veya otomasyon etkinleştirmesi yok. RELEASE_READY=false.
