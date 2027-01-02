# AUD-03 — Seçili durdurma kapsam doğrulaması 06

02.01.2027 · önceki HEAD `d8de8ed6230d5911f237028ab673232a41c5fb40` · CI 53286162183 SUCCESS (227/227).

**AUD-03-09:** sessions.stopSelected(undefined/null) stopMany varsayılan/global yoluna düşüyordu. Geçersiz identity doğrulaması ise halted=true sonrasında ve try dışında gerçekleştiği için diğer oturumlar kilitlenebiliyordu. Seçili identity dizisi sınır/own-index/verifiedChat kontrolü ile önce Set'e çevrilir; yalnız emergencyStop null/global yolu kullanır. Geçersiz giriş init/state mutation öncesi reddedilir. Geçerli duplicate seçimi idempotent kalır.

**AUD-03-10:** chatTargets.stopSelected sparse dizi map boş indekslerini atlıyordu. Ardından for-of ile undefined cancellation/invalidate çağrısına ulaşabiliyordu. Bütün indeksler ve kimlikler yan etki öncesi doğrulanır. Bu düzeltme yalnız durdurma kapsamını korur, yeni çalışma yetkisi vermez.

RC.6 yerel ZIP kaynakları sessions.js SHA-256 2da53877f366f9a7a8a51fd9f7cc9d4e8bac4ef8ca227c98e2375321fd4d4189 ve chat-targets.js SHA-256 6799984b2bf5930cb5d73ed7d9d599a7820d70fde65152e4ae7ffaa6d126affa ile önceki scope pinleri eşleşti. Node v22.16.0 `node --test --test-timeout=10000 tests/aud03-selected-stop.test.js`: önce 1/3 PASS, 2 FAIL (eksik rejection); sonra 3/3 PASS, fail/skip 0. Test geçersiz undefined/null/empty/sparse/invalid identity girişlerinde storage değişmemesi, diğer oturumların READY ve unhalted kalması, sparse target isteğinin cancellation yan etkisi olmaması, geçerli seçili stop ve global emergency stop davranışını doğrular. Yeni sessions SHA-256 1cd63cd3681542c815e91dca0a77e42e6a310c6afc2ff63211ef85b0cdc852c7; chat-targets SHA-256 ddb9fdfd9122e662bd621f562990d1fc2f2487c530300328234f62ae9ca7d695.

Yerel servis/fixture kusurları; gerçek kullanıcının IPC üzerinden bu hatayı yaşadığı kanıtlanmadı. Mevcut geçerli stop sonrası durable readback/latch, acil durdurma, provider/izin ve kapalı özellik sözleşmeleri değişmedi. Tam CI 53286846603 job 165022137807 SUCCESS: 230/230, fail/skip 0, bütün CI kapıları PASS. Gerçek saha açık. RELEASE_READY=false.
