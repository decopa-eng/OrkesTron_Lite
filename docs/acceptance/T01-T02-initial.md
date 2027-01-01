# T01–T02 ilk uygulama kaydı

2027-01-01 · OLP-001-R05 · önceki HEAD ed4e2498d1552928a6c4e5885cb286feadcffe78. Kaynaklar aynı commit ağacında. 1.0.0 hazır değildir.

- AC-T01-01 PASS: 5.3.0 commit 3367046f44fe533a1baa692f66c4a0f67d1e980b, 55 blob; manifest R05'te doğrulandı. Kullanıcı 5.3.0 saha bildirimi Lite testi değildir.
- AC-T01-02 PASS: kullanıcı kendi kaynaklarına izin verdi; açık/özel depo ayrımı doğrulandı. İlk iskelet özgün, özel kaynak/varlık aktarılmadı. Sonraki aktarımlarda parça bazlı köken/lisans kontrolü.
- AC-T01-03 PASS (karar belgesi; entegrasyon PASS değil): [OpenAI kullanım koşulları](https://openai.com/policies/row-terms-of-use/) otomatik veri/çıktı çıkarımını yasaklar. [ChatGPT zamanlanmış görevleri](https://help.openai.com/en/articles/10291617-scheduled-tasks-in-chatgpt) ayrı desteklenen akıştır; mevcut sohbetin bitişini üçüncü taraf Edge uzantısına bildiren resmi izinli sözleşme doğrulanmadı. Onaylı/otomatik canlı yol uygunluk kanıtı bekliyor (T07-03/04 BLOCKED). Kullanıcı kontrollü yerel hazırlama bağımsızdır. 5.3.0 saha bildirimi inkâr edilmez.
- AC-T01-04 PASS: 55 AC, 12 paket, 12 NEG, 3 politika ve kanıt yöntemi.
- AC-T01-05 PASS: connector erişimi doğrulandı; yerel Node 22.16.0, Git 2.47.3, Python 3.13.5, Chromium mevcut. Kullanıcının gerçek Edge profili yok (F NOT_TESTED); ZIP teslimi T11. Kullanıcı standard ücretsiz GitHub runner ve ücretsiz özelliklere izin verdi. [GitHub billing](https://docs.github.com/en/actions/concepts/billing-and-usage) public standard runner ücretsiz; larger/ücretli kullanım yok. Geliştirme CI tek Ubuntu standard runner, salt okuma, yalnız kaynak/test değişikliklerinde; ücretli hizmet yok.
- T02: özgün MV3 0.0.1, yalnız storage izni, sıfır harici çalışma zamanı bağımlılığı. Aynı fonksiyon gövdelerinde JS çalışma ortamında 10/10 sentetik senaryo PASS (default, recreation, foreign sender, foreign URL, tab sender, wrong version, provider and extra fields, invalid state, storage failure, prompt preserved); manifest giriş/izin ve import çözümleme/döngü statik kontrolü PASS. Node npm test ve gerçek GitHub CI sonucu bu kayıt oluşturulurken henüz alınmadı; T02 alt görevleri IN_PROGRESS, Node/CI doğrulaması sonrası kapatılır. Gerçek Edge yükleme T12; otomasyon yok.

## Referans envanteri (kimlik ve boyut)

| Dosya | Blob | Bayt |
|---|---|---:|
| assets/orkestron-symbol.svg | 604a3de0f542d17056637c701a83f156cc5581a2 | 1763 |
| assets/orkestron-wordmark.png | 0836b6df86009f341361b78cd5d04b7b12741de7 | 65755 |
| assets/orkestron-wordmark.svg | a070c5aa30830960dca25c328c569e37a210a437 | 2251 |
| background.js | 3c496bc6693dc95c57706c112e164995ccaa9c6e | 525 |
| content.js | ce0becc27130ff25ed5371cef649c4133bd575f4 | 40630 |
| dashboard.css | 79f0f9a4706c13e13235620675c40c54d464bbc4 | 43260 |
| dashboard.html | a0a8d52e420e1caa10798003456325c19ae9b174 | 33076 |
| dashboard.js | 68b9d6c89107a7d066551cdb3d50372f9676af74 | 92234 |
| icons/icon128.png | 470d885c372ead8174807acb3fb0dfd311728a77 | 12545 |
| icons/icon16.png | 3f5f09dcb30837c87ff946242fc04ec8eb34bb2b | 783 |
| icons/icon32.png | 9c119c3ffc21d26eb613dd81ee23e7050ac7dcfd | 2037 |
| icons/icon48.png | 004d4410a7df897331c9dfff8ab84a761d6dd7d0 | 3517 |
| manifest.json | 074b6ce7b04a34d05a6904a2ec43c05834f85209 | 1249 |
| popup.html | 6706306ab078e535175808e0de966a21f23075aa | 3457 |
| popup.js | 383d728a7cdfd3c40459ea0a287499ce74a8e488 | 181 |
| provider-adapters.js | e377cad2fcb71341a94de57c719692d4c1c44894 | 3801 |
| sessions.css | 5ecf3c26d1b25b532156105314bc32faf997092c | 11142 |
| sessions.html | 9d10aca4cf6c5a117b547a1a777ba52f1d2fa65c | 6430 |
| sessions.js | 2eeeb6d1074dfd1fbe862240f35d5735de480b95 | 19751 |

## CI sonuç doğrulaması

- Kaynak commit: `dc9e9298c8baa6a249aeb9da4b26fc68f598a4b7`.
- [Foundation CI #1](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53177190168): GitHub API sonucu `completed / success`; workflow `npm test` (Node test runner), 10 sentetik sözleşme senaryosu ve yapı kontrolü. Standart `ubuntu-latest` kullanılır. Ücretli runner yok.
- T02-01–04 PASS: manifest/izin, modül sınırları ve mesajlaşma, yeniden yaratılan handler fixture, geçersiz istek/kimlik/sürüm/veri ve test altyapısı; gerçek Edge ortamı ve canlı otomasyon kabulü değildir. Yerel container GitHub DNS çözümleyemediği için Node testinin repo kaynaklarına karşı kanıtı CI'dır. Gerçek Edge T12 NOT_TESTED.
