# R07 — Yerel işlem iptali, kesinti ve bildirim dayanıklılığı

OLP-001-R07 · test edilen kaynak `6340e576953be8992c5066cc799da97b43881d78` · 2027-01-02 Türkiye saati / CI log 2027-01-01 UTC.

## Düzeltmeler

- Mevcut seri yerel işlem kuyruğunda stop epoch ve hedef/master kimlikli iptal kaydı, başlangıç/hazırlama/sürdürmeye de uygulanır. Seçili stop, halen devam eden hazırlama sonucunu reddeder ve diğer master korunur. Offline sırasında başlamış yerel yazım geri alınmaz, fakat hazır sonuç verilmez; kesinti kuyruğu müdahale durumuna geçirir. Stale pause yalnız hazırlama/sürdürme yetkisini geçersiz kılar; bekleyen devri stop'a dönüştürmez. Eklenti hiçbir gerçek gönderim yapmaz.
- Pending handoff kesinti yazımı, suspend ve disrupt güvenli kayıt hatasında mevcut ortak storage latch devreye girer; eski teyitle transfer/start/resume yapılamaz, global stop doğrulaması gerekir. Başarılı reconnect otomatik arm etmez. Offline ve halted durumları mevcut görünümde gösterilir; yedi hata türüne TR/EN çözüm açıklaması eklenir.
- Bildirim dedup: yazım ve readback eşleşmeden native bildirim çağrısı yok. Kayıp ACK ile kalıcı kayıt eşleşiyorsa tek girişim; kaydedilmemiş sessiz yazımda bildirim ertelenir. Başarılı normal devir sessiz kalır.
- Yeni izin, dış bağımlılık, ikinci scheduler veya yeni ekran yok. Bağımsız güvenlik taraması önceki oturum sınırlaması nedeniyle yok; bu değişiklik risk odaklı yerel kaynak incelemesi ve CI ile doğrulandı.

## Kabul ve CI

T07-05 PASS (U,I): T07-05 permission/connection/unknown provider testleri, native yanlış kimlik ve sekme durumları; R07 typed length/quota/unknown fixture; runtime handoff exact sender, attestations, stale cancel ve offline/host kesintisi; gerçek sağlayıcı sinyali yoksa UNKNOWN/BLOCKED. Bu **yalnız adaptörün arıza sözleşmesinin kabulüdür**; canlı limit algılaması, otomatik devam, otomatik devir veya gerçek saha kabulü değildir. T10 önceki yerel regresyon korunur. T07-12/13/14, T08-05 ve T09-03 ilgili yerel ilerleme mevcut; gerçek F/canlı bağlantı veya kalan yerel koşullar nedeniyle henüz tam PASS değildir.

| Run | Kaynak | Sonuç |
|---|---|---|
| [#41](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53202560729) | 0c950e36719d2000b53b396688fdbd5037bbacc6 | 119/119, tüm adımlar PASS |
| [#42](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53202768713) | `6340e576953be8992c5066cc799da97b43881d78` | 120/120 PASS, fail 0, skip 0; Chromium DOM, performans ve ZIP PASS, job 164753471618 |

Önceki 115 test korundu, 5 yeni grup. #42 Linux x64 Node v24.24.0, ücretsiz standard GitHub runner; 100 STOPPED / 30 liste = 30 okuma, mean 1.235 ms, idle 501 ms / CPU 1.054 ms; tek koşu, gerçek Edge CPU/RAM veya güvenilir hızlanma yüzdesi değildir. Deterministik test ZIP 35 dosya, 224354 kaynak bayt, 76446 ZIP bayt, SHA-256 cc048aa317635cc9f0eb743ce7eafc76625a951a1b583292bde63c40385b3875. Gerçek dağıtım dosyası/RC değil.

## Kalan kapılar

- T07-03/04 BLOCKED; T07-08/09/10 ve R07 otomatik devir gerçek izinli sağlayıcı mekanizması açık. Saf fixture canlı kanıt yerine geçmez.
- T07-06/07/11/12/13, T07-16–20, T08/T09 ve T10-04/05 gerçek Edge/Windows veya ilgili tamamlanmamış yerel/canlı koşullarını gerektirir. T07-14 saf/fixture kanıtı var, gerçek tetik bağlantısı açık. Kalan tamamlanabilir yerel kusurlar hedefli ele alınır; tüm geçmiş testler salt rapor güncellemesi için tekrar çalıştırılmaz.
- T11 eksik geliştirme RC için planın açık kullanıcı kararı ve yerel kapısı korunur. Bu tur RC oluşturulmadı, yayın yapılmadı. T12 ayrı gerçek saha.

32/73 kesin AC (%43,84); 6/12 paket (%50). RELEASE_READY=false.
