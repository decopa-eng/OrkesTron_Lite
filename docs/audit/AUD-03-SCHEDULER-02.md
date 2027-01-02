# AUD-03 — Yerel zamanlayıcı sınırları 02

02.01.2027 · önceki HEAD `4c403bad9b3bc38cafeec787bd358e0efbc6e582`, CI 53284013316 SUCCESS (217/217). T07-11 yerel alarm sözleşmesi.

| ID | Kök neden | Düzeltme |
|---|---|---|
| AUD-03-03 | localDue doğrudan clock()+remaining; undefined/NaN gibi değerler hesap/karşılaştırmaya giriyor, eski schedule geçerli görünebiliyor | Deadline aritmetiğinde finite, nonnegative ve MAX_SAFE_INTEGER üst sınırı; bozuk girdide mevcut UNAVAILABLE/clear/report |
| AUD-03-04 | Native alarma giden when hesaplarında clock doğrulaması yok | Kullanılan her clock örneği ve hesaplanan deadline doğrulanır; NaN/Infinity/string/negatif değer native create çağrısına geçmez |

Doğrulanmış RC.6 ZIP SHA-256 740a01a92fd85206beafadaedde3acb1f665ed6110f020cfb4342cbf4a333437; açılan scheduler git blob 248188ac7091afd8e605f11ccee510012d34d98f güncel HEAD ile eşit. Yerel Node v22.16.0 `node --test tests/aud03-scheduler.test.js`: önce 1/3 PASS, 2 FAIL (eski SCHEDULED ve SCHEDULED/NaN), sonra 3/3 PASS, fail/skip 0. Yeni SHA-256 039a6b13a356d3abe67b3ad16e3b959900099ab2a2b0f38ff1c24e4c8979c3c4, git blob 021ba6d53b760cb0506b6c7c4e31a48ac130ce53. Scope pin eklendi.

İnceleme: createLocalScheduler, serial, sync, onAlarm, mevcut sessions.nextLocalDeadline ve recheck sözleşmesi, background alarm bağlantısı, T07-11/R08 testleri. Null idle, 0 ve kesirli geçerli süreler, 1000ms taban, tek alarm, dedup, önce durable refresh sonra mevcut recheck ve hata raporu korunur. Optional hint'in yokluğu ve nonpositive/nonfinite hint'in eskisi gibi dikkate alınmaması değişmedi. Yeni alarm/izin/etkinleştirme veya canlı özellik yok. Testler sentetik native API fixture; gerçek Edge ya da gerçek saat arızası kanıtı değil. Tam CI 53284573026 job 165014851048 SUCCESS; 220/220, fail/skip 0, bütün CI kapıları PASS. Gerçek saha açık. RELEASE_READY=false.
