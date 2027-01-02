# AUD-02 — Favori kapasitesi 04

02.01.2027. RC.5 doğrulanmış dağıtım kopyasında Node v22.16.0. Önceki command-library.js SHA-256 c6d7ca3e1e9ea390ab0e6038e074e3385e472fca97d09401493db449796ae592.

**AUD-02-10 / T04-03:** listCommands görünmeyen eksik favorite ID'leri filtreliyor; favorite mutation filtrelemeden append yapıyordu. 109 artık mevcut olmayan ID + 1 gerçek favorite ile yeni geçerli favorite INVALID_COLLECTION. Geçerli 110 favorite senaryosu korunmalı. Önce 1/2 PASS, düzeltme sonrası 2/2 PASS, fail/skip 0. Test `tests/aud02-favorites.test.js`; yeni SHA-256 4e5aa99d9b823d1702e4c19abf5f47244effd62f501947cc56644a19d84e69eb. Yalnız açık favori düzenlemesinde eksik referanslar temizlenir; default ID/recent, geçerli favori sırası ve 110 sınırı korunur. Kalıcı veri şeması ve yetkiler değişmedi. Scope hash güncellendi. Önceki CI iptal edildi; yeni bütünleşik CI açık. Komut kütüphanesinin bütün davranış denetimi henüz tamamlanmadı.

RELEASE_READY=false.
