# AUD-01 — Dinamik yerel arayüz incelemesi 10

02.01.2027 · sabit kaynak `d00bc71a34c701060f69fb469b9cde7743453604`. Yerel durum okuma CI: kaynak d00bc71a34c701060f69fb469b9cde7743453604 / run 53297934819 / job 165056974913 SUCCESS, Node 257/257, fail/skip 0; Chromium, performans, paketleme ve R09 SUCCESS (17 eşit, 18 pinli).

src/ui/popup.js blob `285f2e457e6204bd2ea73f76795c044dd5f84fa5`; önceki kaynak incelemesi ve son read düzeltmesi birlikte değerlendirildi. tests/fixtures/ui-browser.js blob `a4e790f16e010251f13ba48d3e6ff5e31b3fc41b`, tests/r09-ui-quality.mjs blob `484531de5e0f4eb455d2d979f49b7acbf7576af9`.

| Yerel arayüz alanı | İncelenen sözleşme / mevcut CI kanıtı |
|---|---|
| refresh, run, requestRefresh, controls | busy/stale, event-driven yenileme, düzenleme odağı, hata sürekliliği, bağımsız emergency stop; eski hazırlama ve backup sonucu regresyonları |
| renderList, renderTarget, updatePreview, seçim ve toplu hazırlama | görünür seçim, yerel hedef ve kapsam, sayacın gösterimi, komut önizleme ve seçili stop sonucu; metadata/rollover UI fixture |
| renderLibrary, editor, builder | taslak, conflict, CRUD, TR/EN ve eski builder önizleme iptali; kullanıcı metni korunması |
| appearance, backup, diagnostics, protection | reddedilen yazım ve kayıp onay, eski backup approval iptali, yerel hata/yeniden okuma ve belirsiz gösterim; önceki AUD-04 ve son CI |
| presentation ve erişilebilirlik | mevcut 66 layout sahnesi, 28 kontrast çifti, klavye/scroll/popup fixture ve performans kontrolü |

Yerel kaynak/test eşlemesi REVIEWED. Bu kayıt gerçek Edge native davranışı, ekran okuyucu, canlı sağlayıcı veya bütün işlevler için formal doğrulama değildir. Canlı işlevlerin UI yetki/sonuç sınırı ayrı sağlayıcı/IPC/worker denetimine tabidir. Yeni yetki, çalışma yolu veya otomatik etkinleştirme yok. Bu tur yeni test çalıştırılmadı; mevcut CI kanıtı kullanıldı.

## Teslim ayrımı
README ilk indirme bağlantısı eski RC.3'e yönlendiriyordu. İlk görünümde doğrulanmış saha paketi RC.6 ve güncel test edilmiş kaynak ayrı gösterildi; RC.3 tarihsel geri dönüş olarak korunur. RC.6 iç ZIP SHA-256 ve kaynak kimliği önceki doğrulanmış T11-dev-rc6 belgesinden alınmıştır. Güncel kaynak için yeni dağıtım ZIP'i bu tur oluşturulmadı, RC.6 güncel kaynak olarak sunulmaz. Saha tekrarından önce kalan kaynak incelemesi ve sabit yeni paket gereklidir; gereksiz ara paket üretimi yapılmadı.

35/42 REVIEWED, 4/42 PARTIAL, 3/42 OPEN. RC.6 saha paketi, 35/73 AC, 7/12 paket değişmedi. RELEASE_READY=false.
