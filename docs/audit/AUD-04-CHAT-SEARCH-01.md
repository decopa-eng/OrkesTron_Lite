# AUD-04 — Sohbet aramasında dil eşleşmesi

02.01.2027 · başlangıç dd46c9c197024be86c0e082884e890aa04b81856 · model blob c4403f848f154b1a904c55387977ed3374034753.

Kök neden: filterRows sabit TR locale kullanıyordu; EN görünümde ITEM/item eşleşmiyor. Model opsiyonel language parametresi ile TR/EN seçer; popup visible() mevcut dili aktarır. TR varsayılan, filtreler, gizli seçim temizleme ve sıralama korunur. Sağlayıcı, IPC, izin ve otomasyon değişikliği yok.

Git blob eşitliği doğrulanmış yerel model, Node v22.16.0: önce 1/3 PASS, 2 FAIL; sonra 3/3 PASS, fail/skip 0. Model ve test node --check PASS. Aday model blob 08f5189fc9bb65c2da9715e0352720aaed92f101, test blob ca064d8b913467569c40827a9bb6e08dea0faf3d. Popup çağrı noktası kaynak düzeyinde eşleştirildi; bütünleşik CI ve gerçek Edge açık.

Model ve popup PARTIAL; RC.6 ve 35/73 AC, 7/12 paket değişmedi. RELEASE_READY=false.

**CI:** AUD-04 chat search CI: source 20f1242a3891a794206d5e489e8fb15d0737f763, run 53288663224 job 165027818399 SUCCESS, 235/235, tüm UI/perf/package/R09 adımları SUCCESS.
