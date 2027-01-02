# AUD-01 — Sekme metadata ve yerel koruma grubu 07

02.01.2027 · sabit kaynak `ce68a2bab566ee4b97e2b166ee7c09ed0e5fe929`. Koruma recovery CI: kaynak ce68a2bab566ee4b97e2b166ee7c09ed0e5fe929 / run 53295362663 / job 165048852731 SUCCESS, Node 252/252, fail/skip 0; Chromium, performans, paketleme ve R09 SUCCESS (18 eşit, 17 pinli).

| Kaynak | Git blob | Yerel kaynak/test eşlemesi |
|---|---|---|
| `src/adapters/chatgpt/tabs.js` | `b34e1f8f19632c8f7f109e3497943b479c3196d1` | parsedRoute/parseConversation, allowedUrl, tabMetadata, requirePermission/discover/resolve/focus; HTTPS ve izin sınırı, normal/project rota, incognito, loading/pending/discarded/frozen, hint ile doğrulanmış kimlik ayrımı, focus readback. chat-targets.test.js ve field-rc5-02-reload.test.js mevcut yerel testleri PASS. |
| `src/services/protection.js` | `7da281e0a5404007333abce6600f696034a34966` | storage intent/readback, epoch recovery, lease acquire/release, geçici metadata ve pending navigation, bağımsız ownership, opt-in, opt-out fence, native power release uncertainty, seri reconcile, guarded, tab events ve failSafe. protection.test.js (14), aud03-protection.test.js (2), aud03-release-metadata.test.js (6), aud04-protection-result.test.js (3), toplam 25 mevcut koruma odaklı Node testi ve Chromium UI fixture PASS. |
| `src/services/messaging.js` | `83699ff2aafd5afbcbd2513a915d79eeae35b9e5` | Önceki 50 route / 458 parser kontrolü; tanılama ve koruma işlem sonucu regresyonları son CI PASS. PARTIAL: diğer servis sonuçları ve canlı yolların ayrı denetimi devam eder. |

**Sınırlar:** Bu inceleme yerel kaynak ve sentetik native API sözleşmesi içindir. URL metadata sağlayıcı içeriği/yanıt kanıtı değildir. Tabs API atomik compare-and-swap sağlamaz; yakın readback gerçek Edge yarış durumlarının tamamını kanıtlamaz. Geçici gezinme sırasında release obligation korunur; farklı kesin kimliğe native mutation yapılmaz. Opt-out storage başarısızlığı mevcut instance'da fenced; kalıcı yazım tamamen erişilemezse worker restart sonrası durable tercih garantisi yok. Native Edge saha (FIELD-RC5-02 ve güç/sekme yönetimi) açık. Herhangi bir sağlayıcı erişimi/otomatik çalışma etkinleştirilmedi.

**Ek açık:** icon48.png ham ikili içeriğini doğrudan okumak için yapılan GitHub contents isteği UTF-8 kısıtı nedeniyle reddedildi; manifest ve paket varlık kontrolü mevcut CI'da başarılı olsa da doğrudan ikili inceleme OPEN bırakıldı.

**Sonuç:** İki dosya REVIEWED; IPC PARTIAL. Önceki CI fixture sorunu yeni bütünleşik CI ile kapandı. Üretim kaynakları/testler bu tur değiştirilmedi, CI tekrarlanmadı. 29/42 REVIEWED, 4/42 PARTIAL, 9/42 OPEN. RC.6 saha dağıtımı, 35/73 AC, 7/12 paket değişmedi. RELEASE_READY=false.
