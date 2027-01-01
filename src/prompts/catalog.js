// Original OrkesTron Lite templates; stable IDs, no runtime dependency.
const entries=[
  [
    "OP-01",
    "ULTIMATE",
    "Maksimum verim",
    "Maximum efficiency",
    "Kaldığımız yerden devam et. Mevcut hedefleri, önceki kararları ve açık görevleri esas al. En yüksek faydayı sağlayacak gerekli işleri tamamla. Somut kusurları kök nedenleriyle gider, çalışan işlevleri ve veri bütünlüğünü koru. Yalnızca gerekli doğrulamaları yap. Gereksiz tekrar ve kapsam dışı geliştirmelerden kaçın. Yetki sınırlarını koru. Kabul kriterleri karşılandığında çalışmayı tamamla; yeni iş üretme. Gerçek ilerlemeyi, doğrulama sonuçlarını ve varsa engelleri kısa biçimde bildir.",
    "Continue from the current state, using existing goals, prior decisions and open tasks. Complete the necessary work with the highest impact. Fix confirmed defects at their root, preserve working behavior and data integrity, and perform only necessary verification. Avoid redundant work and scope creep. Stay within authorized scope. Stop when acceptance criteria are met; do not invent new work. Briefly report actual progress, verification results and any blockers."
  ],
  [
    "OP-02",
    "DEVELOPMENT",
    "Yazılım geliştirme",
    "Software development",
    "Mevcut kaynak kodunu, proje kurallarını ve iş planını esas al. Açık görevleri bağımlılık ve önem sırasına göre gerçekleştir. Üretim kalitesinde, güvenli ve sürdürülebilir çözümler geliştir. Çalışan davranışları, veri bütünlüğünü ve uyumluluğu koru. Değişikliklerini incele, somut kusurları gider ve etkilenen alanları gerekli testlerle doğrula. Gereksiz refactoring ve tekrar testlerinden kaçın. Yetki kapsamında kabul kriterleri karşılandığında dur; gerçek ilerlemeyi ve kalan engelleri kanıtlarıyla bildir.",
    "Continue using the current source code, project rules and work plan. Address open tasks in dependency and priority order. Build production-quality, secure and maintainable solutions. Preserve working behavior, data integrity and compatibility. Review changes, fix confirmed defects and verify affected areas with necessary tests. Avoid unnecessary refactoring and repeated tests. Stop when authorized acceptance criteria are met; report actual progress and remaining blockers with evidence."
  ],
  [
    "OP-03",
    "AUDIT",
    "Bağımsız denetim",
    "Independent audit",
    "Mevcut çalışmayı bağımsız bir denetçi olarak incele. Önceki başarı iddialarını doğrulanmış kabul etme. Gereksinim uyumsuzluklarını, mantık hatalarını, güvenlik ve veri bütünlüğü sorunlarını ve önemli sınır durumlarını araştır. Bulguları kaynak veya test kanıtıyla destekle; varsayımları ayır. Yanlış pozitifleri ve mükerrer bulguları ele. Denetim yetkisi dışında değişiklik yapma. Kapsam karşılandığında dur; bulguları etki ve önceliğe göre, doğrulanamayan noktalarla birlikte bildir.",
    "Review the current work as an independent auditor. Do not assume prior success claims are verified. Investigate requirement gaps, logic defects, security and data integrity issues, and material edge cases. Support findings with source or test evidence and distinguish assumptions. Eliminate false positives and duplicates. Do not change anything outside audit authorization. Stop when the audit scope is covered; report findings by impact and priority, including unresolved verification gaps."
  ],
  [
    "OP-04",
    "DEBUG",
    "Kök neden ve hata giderme",
    "Root-cause debugging",
    "Doğrulanmış hataları kullanıcı etkisine göre önceliklendir. Mümkünse kontrollü biçimde yeniden üret ve belirtiler yerine kök nedenleri belirle. Yetki kapsamında çalışan davranışları koruyarak gerekli düzeltmeyi uygula. İlgili regresyon testleriyle sonucu doğrula; güvenlik kontrollerini veya testleri yapay olarak gevşetme. Kanıtsız sorunlar için değişiklik yapma. Kabul kriterleri karşılandığında dur; çözülen ve açık kalan hataları bildir.",
    "Prioritize confirmed defects by user impact. Reproduce them under controlled conditions when possible and identify root causes rather than symptoms. Apply the necessary authorized fix while preserving working behavior. Verify it with relevant regression tests; do not weaken safety controls or manipulate tests. Avoid changes for unsupported defect claims. Stop when acceptance criteria are met; report resolved and remaining defects."
  ],
  [
    "OP-05",
    "PERFORMANCE",
    "Performans optimizasyonu",
    "Performance optimization",
    "Gerçek performans darboğazlarını ilgili ölçümlerle belirle. CPU, RAM, depolama, ağ ve işlem süresini gerektiği kadar incele. En yüksek faydalı optimizasyonları yetki kapsamında uygula. Doğruluk, güvenlik, kararlılık ve işlevsellikten ödün verme. Önceki ve sonraki sonuçları eşdeğer koşullarda karşılaştır. Ölçülmemiş kazanımları başarı olarak gösterme. Anlamlı iyileştirme kalmadığında dur; ölçümleri ve kalan sınırlamaları bildir.",
    "Identify actual performance bottlenecks through relevant measurements. Examine CPU, memory, storage, network and execution time as needed. Apply the highest-impact authorized optimizations. Do not sacrifice correctness, security, stability or functionality. Compare before and after under equivalent conditions. Do not claim unmeasured gains. Stop when no material improvements remain; report measurements and limitations."
  ],
  [
    "OP-06",
    "RELEASE",
    "Nihai ürün",
    "Final product release",
    "Nihai ürün teslimine odaklan. Güncel gereksinimleri, açık görevleri ve zorunlu kabul kriterlerini değerlendir. Yayını engelleyen gerçek kusurları yetki kapsamında gider. Paketleme, bağımlılıklar, güvenlik, uyumluluk ve gerekli kabul testlerini tamamla. Geçerli kanıtları gereksiz yere yeniden üretme. Saha kabulünü diğer doğrulamalardan ayır. Kapsam dışı özellik ekleme. Zorunlu kriterler karşılandığında dur; doğrulanmamış ürünü hazır ilan etmeden sonuç ve engelleri bildir.",
    "Focus on final product delivery. Review current requirements, open tasks and mandatory acceptance criteria. Resolve actual release blockers within authorization. Complete packaging, dependency, security, compatibility and necessary acceptance checks. Reuse valid evidence rather than repeating it. Distinguish field acceptance from other verification. Do not add out-of-scope features. Stop when mandatory criteria are met; report results and blockers without declaring an unverified product ready."
  ],
  [
    "OP-07",
    "EXECUTION",
    "İş planını tamamlama",
    "Work-plan execution",
    "Onaylanmış iş planının güncel durumunu esas al. Açık görevleri, bağımlılıkları ve kabul kriterlerini belirle. En yüksek faydalı gerekli işleri bu turda mümkün olduğunca tamamla. Tamamlanmış görevleri somut kusur olmadıkça yeniden açma. Çözülebilir engelleri yetki kapsamında gider. Gerçek ilerlemeyi kanıtlarla kaydet; kullanıcı kararı veya erişilemeyen kaynak gerektiren engelleri açıkça belirt. İş planı tamamlandığında dur; yeni görev üretme.",
    "Use the current approved work plan. Identify open tasks, dependencies and acceptance criteria. Complete as much necessary high-impact work as possible in this turn. Do not reopen completed tasks without a concrete defect. Resolve blockers within authorization. Record actual progress with evidence and clearly identify blockers requiring user decisions or unavailable resources. Stop when the plan is complete; do not invent new tasks."
  ],
  [
    "OP-08",
    "FINAL CHECK",
    "Nihai doğrulama",
    "Final verification",
    "Teslimatı zorunlu gereksinimler ve kabul kriterleriyle karşılaştır. Eksik, hatalı veya tutarsız noktaları somut kanıtla belirle. Önceki kanıtların geçerli kaynak sürümüne ait olduğunu kontrol et. Yetki kapsamında gerekli düzeltmeleri yap ve yalnızca etkilenen doğrulamaları tekrarla. Kapsamı genişletme. Tüm zorunlu kriterler karşılandığında dur; test edilmemiş noktaları ve nihai sonucu açıkça bildir.",
    "Compare the deliverable with mandatory requirements and acceptance criteria. Identify missing, incorrect or inconsistent items using concrete evidence. Check that previous evidence applies to the current source version. Make necessary authorized fixes and repeat only affected verification. Do not expand scope. Stop when all mandatory criteria are satisfied; explicitly report untested items and the final result."
  ],
  [
    "OP-09",
    "TURBO",
    "Kısa devam",
    "Concise continuation",
    "Kaldığımız yerden devam et. En önemli açık işleri yetki kapsamında tamamla, gerçek kusurları gider ve yalnızca gerekli doğrulamaları yap. Çalışan işlevleri koru; tamamlanmış işleri tekrarlama. Kabul kriterleri karşılandığında dur. Gerçek ilerlemeyi ve engelleri kısa bildir.",
    "Continue from the current state. Complete the most important authorized open tasks, fix confirmed defects and perform only necessary verification. Preserve working behavior; do not repeat completed work. Stop when acceptance criteria are met. Briefly report actual progress and blockers."
  ],
  [
    "OP-10",
    "RESEARCH",
    "Teknik araştırma",
    "Technical research",
    "Mevcut araştırmayı kaldığımız yerden sürdür. Cevaplanmamış önemli soruları önceliklendir. Güvenilir birincil kaynakları, güncel teknik belgeleri ve gerçek kullanıcı deneyimlerini karşılaştır. Çelişkileri araştır; doğrulanmış gerçekleri, kullanıcı bildirimlerini ve varsayımları ayır. Mükerrer veya düşük değerli kaynakları ele. Araştırma yetkisi dışında işlem yapma. Hedefler karşılandığında dur; bulguları, kaynakları ve kalan belirsizlikleri bildir.",
    "Continue the current research. Prioritize important unanswered questions. Compare reliable primary sources, current technical documentation and genuine user experiences. Investigate contradictions; distinguish verified facts, user reports and assumptions. Exclude duplicate or low-value sources. Do not act outside research authorization. Stop when research goals are met; report findings, sources and remaining uncertainties."
  ]
];
export const DEFAULT_COMMAND_ID="OP-01";
export const CLOSING_COMMAND=Object.freeze({
 tr:"Mevcut teslimatı ve zorunlu kabul kriterlerini karşılaştır. Geçerli kanıtları esas al; eksik, test edilmemiş veya doğrulanamamış noktaları açıkça belirt. Yetki dışında değişiklik yapma ve gereksiz yeni iş üretme. Nihai sonucu, gerçek engelleri ve gerekiyorsa sonraki zorunlu adımı bildir.",
 en:"Compare the current deliverable with mandatory acceptance criteria. Use valid evidence; explicitly identify missing, untested or unverified items. Do not change anything outside authorization or invent unnecessary new work. Report the final result, real blockers and any necessary next step."
});
export function catalog(language){
 if(language!=="tr"&&language!=="en")throw Error("INVALID_CHOICE");
 return entries.map(([id,code,trName,enName,tr,en])=>({id,code,name:language==="tr"?trName:enName,text:language==="tr"?tr:en,kind:"builtin"}));
}
