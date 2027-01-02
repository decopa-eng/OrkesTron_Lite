# AUD-03 — Yerel worker boundary journal veri bütünlüğü

02.01.2027 · başlangıç 08ff3e0c7f3cbb945ed03854ef9cd3736fed914c. Kaynak ve dört import bağımlılığı yerel kopyada git hash-object ile depo bloblarına eşit doğrulandı: worker-boundary dff62450d629d3bbccf7e37a9800c94ce4beb8ea, session-record 14d987199605378afa5262263cd2c4b882354792, session-clock 9cf8bab100864d65c9ca660f7adce395cd842693, continuation-lifecycle 51e32960284456cd28355d9959044cfca8d2a654, validation 6d443d6ed13bafdcf66358cf900a5b6bed04b765.

Kök nedenler: Array.every/some boş indeksleri atladığı için seyrek kayıt dizileri geçerli sayılıyordu. Recursive eşitlik array.length kontrolü yapmadığı için trailing hole eklenmiş readback yanlışlıkla doğrulanıyordu. Her ikisi Node v22.16.0 sentetik storage fixture'da yeniden üretildi.

En dar düzeltme: dense own-index ve own enumerable alan sayısı kontrolü; array length eşitliği. Bozuk kayıt EVIDENCE_STALE ile reddedilir ve mevcut writer fence korunur. Geçerli save/list/recreation/consume/revoke değişmez. Üretimde recovery yolu bağlı değil; bu yerel sözleşme denetimi, gerçek Edge serializer kusuru veya canlı kurtarma kanıtı değildir. Yeni izin, gönderim, sağlayıcı erişimi veya aktivasyon yok.

Hedefli test: önce 1/3 PASS, 2 FAIL; sonrasında 3/3 PASS, fail/skip 0 (ek malformed array örneği de son testte doğrulandı). Node --check source/test PASS. Aday kaynak blob cd15346ca946675dbe83e03f1ad42d9c4ae5531b, test blob 60d672e3bb1a185abd9f7d20e491668af73a595a, SHA-256 3a253e94f245cee2123fab1e8acf56093132c8569c0173ce93ef851b758bfeaf. R09 pin eklendi; yeni bütünleşik CI açık.

Feature record CI: source 08ff3e0c7f3cbb945ed03854ef9cd3736fed914c, run 53289249771 job 165029668950 SUCCESS, 238/238, fail/skip 0; all UI/performance/package/R09 steps SUCCESS, 20 unchanged and 15 pinned protected files. RC.6 saha dağıtımı, 35/73 ürün AC ve 7/12 paket değişmedi. RELEASE_READY=false.

**CI:** Worker journal CI: source 978c6360fbca7c704f1564fa0bfb61845bff2306, run 53289798132 job 165031413525 SUCCESS, 241/241, fail/skip 0; UI/performance/package/R09 all SUCCESS, 19 unchanged and 16 pinned protected files.
