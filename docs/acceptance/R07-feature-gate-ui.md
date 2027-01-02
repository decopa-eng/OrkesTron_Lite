# R07 — Kullanıcı yönetimli otomatik devam gate ve saha UX

2027-01-02 Türkiye saati. Kaynak `17b12142e7fb5598d0559ed3b28fb482e71c3253`. Kullanıcı yazılı yetkisi ulaştığında kapsamını kendisinin yönetebilmesini istemiştir; belge görülmedi ve yetki doğrulanmadı. Bu çalışma belge değildir.

- Ayrı yerel `ol.features.v1`: varsayılan false; açık kullanıcı teyidi ve UI'da optional scripting izni. Checked write/readback, malformed/missing kayıtta false, harici false/removal revoke; true storage event mevcut worker'a kendiliğinden grant vermez. Yedek ve sohbet ayarına dahil edilmez. Başarısız disable yazımı mevcut worker'da kapalı kalır; kalıcı yazım doğrulanmadıysa kullanıcı ayarı tekrar kontrol etmelidir. Worker yeniden kurulunca geçerli kayıt tercih olarak okunabilir; **oturum yetkisi yeniden kurulmaz**.
- Üretim background aynı coordinator, live-send, sessions ve tek scheduler'ı dinamik gate ile bağlar. Açık start/resume, etkin ve exact tab/document/last turn, değişmez prompt ve total limit zorunlu; yalnız tek hedef başlatma, batch auto yok. Gate açmak işlem başlatmaz. Gate kapatma, seçili/global stop, navigation, permission loss ve offline eski lease'i iptal eder; sonraki gönderim yetkisi yok. Önceden gerçekleşmiş click geri alınamaz; belirsizlikte tekrar yok. Worker restart sonrası açık resume gerekir. Arka plan sekmeleri ve gerçek MV3 alarm/worker sürekliliği doğrulanmadı; etkin sekme şartı korunur, yanlış hedefte zorla odak yok. Otomatik rollover enabled snapshot bloke. T07-04 formal BLOCKED; gerçek uygunluk ve saha yok.
- T08/T09 saha UX: native scope'tan yalnız normal/project/unknown enum, proje kimliği veya URL eklenmez. Başlatılmadı etiketi, dar panelde tek satır başlık ve focus, daha büyük yardımcı metin, pasif kontrol okunabilirliği, 3 satırlı fakat eksiksiz kaydırılabilir önizleme. Gerçek Edge yeniden doğrulaması açık. Panel içindeki açma düğmesi henüz değişmedi; güvenilir görünüm tipi tespiti ayrı.
- Yeni izin veya harici bağımlılık yok. Mevcut 0.0.1-dev-rc.1 ZIP değişmedi, yeni kurulum paketi üretilmedi.

## Kanıt

[#58](https://github.com/decopa-eng/OrkesTron_Lite/actions/runs/53224330038) job 164822199863, **151/151 PASS**, fail 0, skip 0; Chromium DOM, performans ve test ZIP PASS. #57 148/149 (missing record undefined); strict boolean ile düzeltildi. 5 yeni Node grup (3 gate, 1 runtime target, 1 dynamic revoke). Chromium tür/başlangıç durumları, normal/project geçişi, explicit gate preference ve no-start; mevcut manual/confirmed fixture regresyonları. Gerçek Edge/ChatGPT hesabında otomatik gönderim testi yapılmadı. Test ZIP 39 dosya, 275171 kaynak bayt, 93727 ZIP bayt, SHA-256 583ef9906d62cfdb63833c87e4abe9bbc4df293e6b85fd2bf689c01222d7f872; dağıtım artefaktı değil.

39/73 kesin AC, 7/12 paket. RELEASE_READY=false.
