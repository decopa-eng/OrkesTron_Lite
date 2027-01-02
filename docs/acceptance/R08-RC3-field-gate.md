# R08 — RC.3 hedefli saha kabulü ve engel matrisi

2027-01-02 · OLP-001-R08 · Geliştirme adayı; nihai yayın değil.

## Sabit kaynak

- RC.3 kaynak `db8472c7c2752e3c739a85e3cfd8a718f6d5d29f`; iç ZIP 99.724 bayt, SHA-256 `9351b90e80c5f1677df81693e3aec6639b5c77689f3098987b6ca44557945b6a`.
- [186/186 CI](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53231800905), [gerçek paket](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53232001340/artifacts/18437957993). Dokümantasyon HEAD `8b1f98d7b4a79682fba1dd82e94cf674ba6b7f65` ile sabit kaynak arasında manifest/src, tests, package.json, ci.yml için 66 blob/mode aynı; yeniden CI gerekmiyor.
- F01–F06 RC.1 kullanıcı teyitleri korunur (T12-field-initial, F03–F06). RC.3 cihaz sonucu olarak sayılmaz. Eski kayıtların eksik hash/sürüm/DPI bilgisi geriye dönük uydurulmaz.
- Yeni kurulumda onaylı ve otomatik tercih kapalı; eski tercih korunabilir. Yazılı kapsam ve sağlayıcı uygunluğu ayrı teyit edilmeden canlı özellik denenmez. Otomatik devir ve worker otomatik recovery üretimde bağlı değil.

## Bir defalık hedefli manuel saha

[Kurulum](../INSTALL-DEV-RC3.md) sonrası cihazda iç ZIP hash, Edge/Windows sürümü, DPI ve monitör sayısını kaydet. Ayrı test profili, hassas olmayan iki sohbet (normal ve aynı projede yeni hedef). Önceki testleri baştan tekrarlama; aşağıdaki değişen/eksik kapsamı tek oturumda gözle. Doğal bir kesinti dışında hesap/model limitini, bellek baskısını veya güvenlik kontrolünü tetikleme.

| Kimlik | Kullanıcı işlemi | Beklenen | İlgili AC |
|---|---|---|---|
| D01 | Normal/proje iki hedef, manuel mod. Seçili hedefi değiştir, birini başlat/duraklat/sürdür/durdur; kopyalanan komut gönderilmez. Başka görünüm açıksa seçili sekmeyi kapat ve listeyi yenile. | Doğru hedef/tür, yanlış sekmede işlem yok, sayaç artmaz, rozet etkin durumla uyumlu; bağımsız hedef korunur. | T07-01, T08-02/03/05/06, T09-02, T12-01/02 |
| D02 | Aynı projede manuel devir: kaynağı duraklat, yeni sohbeti elle aç, kullanıcı tarafından görev/plan/son SHA referansını aktar, aday ve üç teyit, yerel aktarım. Yanlış kapsam adayı varsa seçilemez. | Eski sohbet kalır, toplam korunur, segment sıfır, yeni hedef PAUSED; yalnız açık sürdürme. Referansın anlaşılmış olduğu iddia edilmez. | T07-16–20, T08-07, T12-06 |
| D03 | İki manuel hedefte sekme koruması ve isteğe bağlı system awake; birini sonra sonuncuyu durdur. Ağ bağlantısını olağan biçimde kısa kes/geri aç veya Edge'i normal kapat/aç. | Koruma doğru bırakılır; kendiliğinden sürdürme yok, sayaç korunur; müdahale/rozet doğru. | T07-06/07/11/12, T09-02, T12-02/05 |
| D04 | Tanılama tercihi açık/kapalı, dışa aktar/temizle; TR/EN hata ve yeni durum etiketleri; dar panel ve normal klavye gezinmesi. Uygulanabilir DPI değerlerini kaydet. | Kayıt yalnız izinli teknik kod ve zaman, sohbet/prompt/hesap içeriği yok; temizleme sonrası sayı sıfır. Görünüm okunabilir. | T07-13, T08-05, T09-04/05, T10-04, T12-01 |

D01'in seçili hedef yazımıyla eşzamanlı kapanma yarışı ve depolama ACK/bozuk yazım senaryoları **CI fixture** ile doğrulanmıştır; kullanıcıdan hata enjeksiyonu istenmez. D01 normal sekme kapanışının gözlemidir, fixture yarışı yerine geçmez. D02 manuel devir sıfır sayaçla geçerli olabilir; pozitif doğrulanmış iş sayacı ve otomatik devir ayrı açık. D03'te yalnız gerçek yapılan kesinti/yeniden başlatma kaydedilir. D04'te ayrıntılı kayıt istemiyorsan test sonrası kapat. Sonunda tümünü durdur, güç tercihinin kapalı ve korumanın bırakılmış olduğunu kontrol et.

## Karar ve bağımlılıklar

| R08 | Gerçek durum / kapatma koşulu |
|---|---|
| P0-01 | Journal/clock ve güvenli pause yerel hazırlık; üretim otomatik recovery yok. Yeni yetki olmadan eski lease/in-flight grant restore edilmez. Gerçek Edge lifecycle ve izinli yol ayrı. |
| P0-02 | Yerel exact-binding regresyonları var; gerçek arka plan devamı NOT_TESTED. |
| P0-03 | Yerel limit türü ayrımı güvenli; gerçek doğrulanmış length sinyali yok. Limit zorlanmaz. |
| P0-04/05/06 | Yerel manuel devir ve fixture; izinli sağlayıcı yeni sohbet, bağlam ve ilk işlem yüzeyi eksik. Otomatik dış işlem yok. |
| P0-07 | Confirmed/auto ayrı default-off tercihler var; otomatik rollover capability UNAVAILABLE. Yeni izin veya gate açılması bu protokolün parçası değil. |
| P1-08 | Yerel sınır ve performans ölçüldü; gerçek uzun yanıt/CPU/RAM açık. |
| P0-09 | D01–D04 NOT_TESTED RC.3. Gerçek canlı F07/F08 BLOCKED. 24 saatlik tek ortak gözlem ve performans nihai uygun adayda; sürekli gönderim şart değil. |

Bu matris mevcut AC durumlarını değiştirmez. Yalnız doğrulanmış gerçek sonuçla ilgili AC yeniden değerlendirilir. Yerel kod/test kanıtı saha kanıtı değildir. D01–D04 bir sonraki bağımsız saha adımıdır; sonuç beklenirken tekrar aynı CI, yeni RC veya kapsam dışı mikro revizyon zorunlu değildir.

## Tek kısa sonuç kaydı

```text
RC.3 iç ZIP SHA-256 (cihaz):
Edge / Windows / DPI / monitör:
D01: PASS / FAIL / NOT_TESTED — not
D02:
D03: hangi kesinti/yeniden başlatma gerçekten yapıldı:
D04: DPI / klavye / tanılama:
Açık kusur: adım, teknik kod, beklenen/gözlenen (anonim)
```

Yazılı uygunluk belgesi varsa kapsam ayrıca değerlendirilir; kişisel/hesap bilgileri paylaşılmaz. 39/73 kesin AC, 7/12 paket. RELEASE_READY=false.
