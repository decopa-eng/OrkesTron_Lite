# AUD-01 — Yerel hedef ve oturum yönetimi 11

02.01.2027 · sabit kaynak `2dea4d88e20176527b346ae5942d1814c05090af`. Son üretim kaynak CI d00bc71a34c701060f69fb469b9cde7743453604 / run 53297934819 / job 165056974913 SUCCESS; 257/257, fail/skip 0; Chromium, perf, package, R09 SUCCESS. Sonraki 2dea4d8 yalnız doküman değişikliği.

| Kaynak | Git blob | Yerel inceleme kapsamı |
|---|---|---|
| `src/services/chat-targets.js` | `4f0b398dd6540149066b16a1ae4b4232ce2d2224` | serial/queueAction/stopEpoch, metadata reconcile, bounded read-only discovery, target/list/preview, yerel start/prepare/change, checked settings copy/default/reset, manuel devir, seçili/global durdurma, offline ve permission loss. Native kimlik ve kapsam eşleşmesi; loading hint yetki vermez. |
| `src/services/sessions.js` | `6f401ccb4881d691510759c933b33468615ba111` | seri yerel kayıt, init/restart, immutable session snapshot, checked id/revision, wait/deadline, safetyWrite/latch, pause/stop/dismiss, manuel devir rezervasyonu/transfer/iptal, suspend/disrupt ve status/list. Fixture-only metadata/kanıt fonksiyonlarının ayrımı. |

Mevcut test dosyaları: chat-targets.test.js 26 test, sessions.test.js 14 test, field-rc5-02-reload.test.js 4 test, rollover-transfer.test.js 19 test, aud03-selected-stop.test.js 3 test. Toplam 66 ortak test; her birinin her iki dosyayı bağımsız kapsadığı iddia edilmez. Bu tur kaynakların tamamı okundu, test envanteri ve risk odaklı yerel test gövdeleri incelendi. Özellikle aynı sohbetin iki görünümü, yanlış kapsam, kaynak ayarı değişikliği, seçili stop sırasında hazırlama, cold-worker stop yazım hatası, tek okuma deadline, 101 transfer ve belirsiz devir iptali mevcut CI kapsamında. Gerçek Edge reload saha kabulü hâlâ açık.

**Sınırlar:** Yerel servis sözleşmelerine ilişkin REVIEWED kaydıdır. armAutomatic, liveSend, reserveLive ve completeLive üretim canlı yollarının erişim/gerçek sağlayıcı teslimat ve tamamlanma kanıtı ayrı açık adaptör, otomatik servis, messaging ve background denetimine tabidir. Fixture yetkisi gerçek sağlayıcı yetkisi değildir. Native metadata readback atomik tarayıcı CAS değildir; depolama tümüyle kullanılamazsa instance latch'in yeniden başlatma sonrasında durable garanti olduğu iddia edilmez. Bu tur yeni yetki, çalışma yolu, özellik etkinleştirme veya eşik değişikliği yok. Yeni doğrulanmış yerel kusur bulunmadı; üretim kaynakları ve testler değişmedi, başarılı CI tekrarlanmadı.

**Sonuç:** 37/42 REVIEWED, 2/42 PARTIAL (background, messaging), 3/42 OPEN (live-probe, live-send, automatic-continuation). REVIEWED yerel kaynak/test incelemesidir; nihai AC kabulü değildir. RC.6 mevcut doğrulanmış saha paketi; güncel kaynak için yeni ZIP henüz yok. 35/73 AC, 7/12 paket. RELEASE_READY=false.
