import {validatePrompt,MAX_PROMPT_LENGTH} from "./validation.js";
const TASKS=Object.freeze({
 general:["Kaldığımız yerden devam et. Mevcut hedefleri ve açık görevleri esas al.","Continue from the current state using existing goals and open tasks."],
 development:["Mevcut kaynak ve iş planını esas al. Gerekli yazılım geliştirmelerini bağımlılık ve önem sırasına göre yap.","Use the current source and work plan. Perform necessary software development in dependency and priority order."],
 audit:["Mevcut çalışmayı bağımsız ve salt okunur biçimde denetle. Somut bulguları etki ve önceliğe göre değerlendir.","Independently audit the current work without making changes. Assess concrete findings by impact and priority."],
 debug:["Doğrulanmış hataları kullanıcı etkisine göre önceliklendir. Mümkünse kontrollü biçimde yeniden üret.","Prioritize confirmed defects by user impact. Reproduce them under controlled conditions where possible."],
 performance:["Gerçek performans darboğazlarını ölçümle belirle; eşdeğer koşullarda önceki ve sonraki sonuçları karşılaştır.","Identify actual performance bottlenecks by measurement; compare before and after under equivalent conditions."],
 release:["Nihai ürün teslimine odaklan. Zorunlu kabul ve yayın koşullarını değerlendir; doğrulanmamış ürünü hazır ilan etme.","Focus on final product delivery. Assess mandatory acceptance and release conditions; do not declare an unverified product ready."],
 research:["Cevaplanmamış önemli araştırma sorularını önceliklendir. Güvenilir birincil kaynakları karşılaştır, çelişki ve belirsizlikleri ayır.","Prioritize important unanswered research questions. Compare reliable primary sources and distinguish contradictions and uncertainty."]
});
const DEPTHS=Object.freeze({
 fast:["En yüksek etkili gerekli işleri önceliklendir; düşük değerli ayrıntılara girme.","Prioritize necessary high-impact work; avoid low-value detail."],
 balanced:["Önem ve riskle orantılı ayrıntıda çalış; gerekli sınır durumlarını ele al.","Work in proportion to impact and risk; address material edge cases."],
 deep:["Kritik varsayımları, bağımlılıkları ve önemli sınır durumlarını sistematik incele; amaç dışı araştırma yapma.","Systematically examine critical assumptions, dependencies and material edge cases; avoid unrelated investigation."]
});
const PRINCIPLES=Object.freeze({
 rootCause:["Somut kusurları kök nedenleriyle gider.","Fix confirmed defects at their root."],
 finalProduct:["Yayını engelleyen gerekli işleri tamamla; kapsam dışı özellik ekleme.","Complete necessary release-blocking work; do not add out-of-scope features."],
 necessaryTests:["Yalnızca gerekli, etkilenen doğrulamaları gerçekleştir.","Perform only necessary verification of affected areas."],
 noRepetition:["Geçerli kanıtları kullan; tamamlanmış işleri gereksiz yere tekrarlama.","Reuse valid evidence; avoid unnecessary repetition of completed work."],
 preserveWorking:["Çalışan işlevleri, veri bütünlüğünü ve uyumluluğu koru.","Preserve working behavior, data integrity and compatibility."],
 evidence:["Gerçek sonuçları kanıtla; varsayımları ve test edilmemiş noktaları ayrı belirt.","Support actual results with evidence; distinguish assumptions and untested items."]
});
const REPORTS=Object.freeze({
 minimal:["Sonucu ve gerçek engelleri en kısa biçimde bildir.","Report the result and real blockers as briefly as possible."],
 short:["Tamamlanan işleri, gerekli doğrulama sonuçlarını ve engelleri kısa bildir.","Briefly report completed work, necessary verification results and blockers."],
 detailed:["Sonucu, önemli kanıtları, gerekçeleri ve kalan engelleri açık biçimde raporla.","Clearly report the result, material evidence, rationale and remaining blockers."]
});
const ORDER=Object.keys(PRINCIPLES);
const READ_ONLY=new Set(["audit","research"]);
const INCOMPATIBLE=new Set(["rootCause","finalProduct","necessaryTests","preserveWorking"]);
const FIELDS=["language","task","depth","principles","report","extra"];
export function builderDefaults(language="tr"){
 if(language!=="tr"&&language!=="en")throw Error("INVALID_CHOICE");
 return {language,task:"general",depth:"balanced",principles:[...ORDER],report:"short",extra:""};
}
export function builderOptions(language="tr"){
 builderDefaults(language);
 return {tasks:Object.keys(TASKS),depths:Object.keys(DEPTHS),principles:[...ORDER],reports:Object.keys(REPORTS),readOnlyTasks:[...READ_ONLY],readOnlyExcluded:[...INCOMPATIBLE]};
}
function validate(input){
 if(!input||typeof input!=="object"||Array.isArray(input)||![Object.prototype,null].includes(Object.getPrototypeOf(input))||Object.keys(input).length!==FIELDS.length||!FIELDS.every(k=>Object.hasOwn(input,k)))throw Error("INVALID_BUILDER");
 const {language,task,depth,principles,report,extra}=input;
 if(!["tr","en"].includes(language)||typeof task!=="string"||!Object.hasOwn(TASKS,task)||typeof depth!=="string"||!Object.hasOwn(DEPTHS,depth)||typeof report!=="string"||!Object.hasOwn(REPORTS,report))throw Error("INVALID_CHOICE");
 if(!Array.isArray(principles)||principles.length>ORDER.length||Array.from(principles).some((x,i)=>!Object.hasOwn(principles,i)||typeof x!=="string"||!ORDER.includes(x))||new Set(principles).size!==principles.length)throw Error("INVALID_BUILDER");
 if(typeof extra!=="string")throw Error("INVALID_TEXT");
 if(extra.length>MAX_PROMPT_LENGTH)throw Error("PROMPT_TOO_LONG");
 return {language,task,depth,principles:ORDER.filter(x=>principles.includes(x)),report,extra};
}
export function buildPrompt(input){
 const config=validate(input),{language,task,depth,principles,report,extra}=config,lang=language==="tr"?0:1;
 const readOnly=READ_ONLY.has(task);
 const omitted=readOnly?principles.filter(x=>INCOMPATIBLE.has(x)):[];
 const applied=principles.filter(x=>!omitted.includes(x));
 const parts=[TASKS[task][lang],DEPTHS[depth][lang],...applied.map(x=>PRINCIPLES[x][lang])];
 // Scope and stop conditions are mandatory, not user-selectable optimization principles.
 parts.push(readOnly?["Salt okunur kapsamı koru; değişiklik, gönderim veya başka yetki gerektiren işlem yapma.","Keep the scope read-only; do not modify, submit or perform actions requiring additional authorization."][lang]:["Yetki sınırlarını ve onaylanmış kapsamı koru.","Stay within authorization and approved scope."][lang]);
 parts.push(["Hedefler ve zorunlu kabul kriterleri karşılandığında dur; yeni iş üretme.","Stop when goals and mandatory acceptance criteria are met; do not invent new work."][lang]);
 parts.push(REPORTS[report][lang]);
 const warnings=omitted.map(principle=>({code:"READ_ONLY_PRINCIPLE_OMITTED",principle}));
 if(extra.length){
  parts.push(["Ek kullanıcı talimatı (yukarıdaki kapsam ve yetki sınırları geçerlidir):","Additional user instruction (the scope and authorization limits above still apply):"][lang]+"\n"+extra);
  if(readOnly)warnings.push({code:"REVIEW_EXTRA_READ_ONLY"});
 }
 const text=[...new Set(parts)].join("\n\n");
 const result=validatePrompt(text);if(!result.ok)throw Error(result.error);
 return {text,config,appliedPrinciples:applied,omittedPrinciples:omitted,warnings,readOnly};
}
// Recompute at the explicit user action, never trust a stale or altered preview.
export function prepareBuiltPrompt(config,expectedText,confirmed){
 if(confirmed!==true)throw Error("BUILDER_CONFIRMATION_REQUIRED");
 const result=buildPrompt(config);
 if(result.text!==expectedText)throw Error("PREVIEW_MISMATCH");
 return result;
}
