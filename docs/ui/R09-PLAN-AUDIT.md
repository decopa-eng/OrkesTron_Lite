# OLP-001-R09 — Beş tur plan denetimi

2027-01-02 · Kullanıcı onayı sonrası tasarım ve iş planı güncellemesi. Uygulama veya ürün kabulü değildir.

| Tur | Bulgu | Yapılan düzeltme |
|---|---|---|
| 1 — Kapsam ve tutarlılık | R08 eski tek ekran/tek form metni üç çalışma alanı ile çelişiyordu; README RC.2'de kalmış. | Tek kabuk/üç alan tanımı, R09 üst durum ve güncel RC.3 linki; eski R08 kayıtları tarihsel; 12 T ve 73 AC sabit. |
| 2 — Bağımlılıklar ve uygulanabilirlik | UI işi canlı izin/saha engeli ile kilitlenmemeli; UI-12 gerçek F ve T11 paket döngüsü oluşturabilir. | UI-01–12 acyclic görev dizisi, T08/T09/T10 yerel kapı → T11 geliştirme RC → T12 etkilenen saha; canlı kabul ayrı. No new runtime authority. |
| 3 — İşlev ve güvenlik kapsamı | Mevcut formun 125 ID'si ve 51 literal bind'i taşınırken kontrol kaybı riski var; selector tek başına davranış kanıtı değil. | Envanter başlangıcı, dinamik handler/message/locale eşlemesi UI-01, status/action matrisi, stop/permission/preview/backup/handoff sözleşmesi; ilgili mevcut AC ek şartları. |
| 4 — Ölçüm ve test ekonomisi | 194 test ve eski RC saha yeni UI kanıtı değil; DPI ile CSS reflow ayrı; dekoratif ayırıcı kontrol sınırı sanılmamalı. | 10 etkilenen PASS yeniden IN_PROGRESS, core/service fixture kabulü korunur, kontrast hesapları, etkileşim başlangıç koşulları, responsive/a11y, baseline/perf eşik incelemesi; yalnız hedefli test ve final yerel CI. |
| 5 — Teslim/devir ve yapısal bütünlük | Yeni RC kaynak/hash ve görsel F gerekli, eski dağıtım korunmalı; plan/prototip ürün kodu değil. | Tek kanonik matris, README ve architecture pointer, gerçek pinned artifact/rollback + D01–D04 değişen kapsam, 29/73 ve 6/12; aşağıdaki yapısal doğrulamalar. |

## Hesaplanan renk çiftleri

WCAG sRGB bağıl luminance formülü; oranlar iki ondalığa yuvarlandı, PASS kararı tam sayısal değerle. Yalnız aşağıdaki çiftler hesaplandı, gerçek CSS/hover/focus/selected ve diğer yüzeyler uygulamada ayrı test edilir.

| Çift | Ön / arka | Oran | Eşik |
|---|---|---:|---:|
| Dark primary | #FFFFFF / #2864B5 | 5.87:1 | 4.5:1 |
| Light primary | #FFFFFF / #245DB0 | 6.43:1 | 4.5:1 |
| Dark muted | #B1BDCD / #1A2029 | 8.60:1 | 4.5:1 |
| Light muted | #526174 / #F5F7FA | 5.89:1 | 4.5:1 |
| Dark text | #F0F3F8 / #101318 | 16.73:1 | 4.5:1 |
| Light text | #1B2430 / #F5F7FA | 14.58:1 | 4.5:1 |
| Dark control border | #77879B / #1A2029 | 4.46:1 | 3:1 |
| Light control border | #758396 / #FFFFFF | 3.86:1 | 3:1 |
| Dark selected text | #F0F3F8 / #202F44 | 12.17:1 | 4.5:1 |
| Light selected text | #1B2430 / #E6EFFC | 13.50:1 | 4.5:1 |
| Dark ready | #69DBA0 / #1A2029 | 9.54:1 | 4.5:1 |
| Dark waiting | #E9BB68 / #1A2029 | 9.18:1 | 4.5:1 |
| Dark danger | #FF9C9C / #1A2029 | 8.18:1 | 4.5:1 |
| Light ready | #167344 / #FFFFFF | 5.88:1 | 4.5:1 |
| Light waiting | #875600 / #FFFFFF | 6.25:1 | 4.5:1 |
| Light danger | #B4232E / #FFFFFF | 6.52:1 | 4.5:1 |

## R08 → R09 kabul etkisi

R08 tarihsel 39/73, 7/12; R09 29/73, 6/12. Yeniden açılan: T07-02, T07-06, T07-07, T09-01, T10-01, T10-02, T10-03, T11-01, T11-02, T11-03. T07-02 gerçek manuel UI/pano, T07-06/07 native koruma kullanıcı UI ve etkilenen saha; T09-01 gerçek panel; T10-01/02/03 yeni kaynak statik/regresyon; T11-01/02/03 yeni sabit kaynak/artifact/teslim. Önceki kanıtlar kaynaklarına bağlı korunur. T03–06/T04–05 yerel servis ve mesaj fixture kabulü yeniden yazılmıyor (docs/acceptance/T03.md, T04.md, T05.md, T06.md); yeni UI uçtan uca eşdeğerlik T08/T10 altında, servis değişirse ilgili AC yeniden açılır. T07-03/04 BLOCKED ve R08 otomatik kurtarma/devir/sağlayıcı uygunluğu değişmedi.

Yapısal doğrulama: 73 mevcut görev/AC kimliği benzersiz, 12 paket, 12 UI adımı bağımlılık sırası, başlangıç 125 benzersiz DOM id / 51 literal bind, tüm hedefler mevcut, 16 kontrast çifti eşik üzerinde. Plan ve docs dışında üretim/test değişikliği yok. Yeni CI/saha yok. RELEASE_READY=false.
