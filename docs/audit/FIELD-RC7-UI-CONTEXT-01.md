# FIELD-RC7 — Bağlama duyarlı arayüz ikinci inceleme

02.01.2027 · kullanıcı ekran görüntüsü: gerçek Edge yan panel açıkken “Yan paneli aç” görünüyordu. RC.7 kaynak d00bc71, başlangıç main 2562014a6d5e02bbb95be7fd38d20ae3bf67ba0c.

Beş ayrı risk odaklı inceleme geçişi:
1. Yüzey: popup genişliği mevcut native getViews kontrolüyle korunur. tabs.getCurrent mevcut belge için kullanılır; popup iki alternatif, yerel tab yalnız yan panel, non-tab gömülü görünüm yalnız ayrı sayfa. Belirsiz veya desteklenmeyen durumda yanlış eylem gösterilmez. Native window ID alınmadan panel açma görünmez. URL/viewport tahmini, manifest/IPC/izin değişimi yok.
2. Seçim: görünür doğrulanmış hedef yoksa seçim başlatma/seç tümü devre dışı; hepsi seçildiyse seç tümü devre dışı, boş seçim temizleme gizli; mevcut seçim modundan çıkış korunur.
3. Durum: normal başarılı liste okumasında yinelenen global sayaç/mod satırı kaldırılır; hata/clipboard mesajları ve listede boş/hata durumu korunur.
4. Aktif snapshot: oturumun sabit metni ve sonraki başlangıç talimatı ayrı etiketlenir. Beşinci geçiş sonrası çapraz kontrol, seçicinin gizlenmesinin mevcut toplu/sonraki başlangıç tercihini saklayabileceğini belirledi; kontrol korunur ve etkisi açık gösterilir. Ayarlar ve yürütme değişmez.
5. Komut favorisi: kayıtlı duruma göre “Favoriye ekle”/“Favoriden çıkar”, TR/EN. Yeni eylem veya yetki yok.

İzole yüzey matrisi 8/8 PASS, değişen JS sözdizimi PASS. İki Node testi, Chromium davranış ve yüzey regresyonları eklendi. Yeni CI ve gerçek Edge readback henüz açık. Bu 5 ayrı inceleme geçişi, 5 tam bağımsız CI değildir. Kaynak/manifest/izin/yürütme sınırları korunur; 35/73 AC, 7/12 paket değişmedi. RC.7 tarihsel sabit paket; bu değişiklikleri içermez. RELEASE_READY=false.

Son çapraz kontrol: önceki variant gizleme tasarımı yerine ayrı gelecekteki başlangıç etiketi; fixture aktif metin eşitliği ve seçim geri dönüşünü kapsar. Yeni CI doğrulaması açık.
