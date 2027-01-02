import {translate,createStaticLocale} from "./locale.js";
import {applyAppearance,applySurface,configureWindowTools,openNativePanel,openStandalone} from "./presentation.js";
import {MAX_ACTIVE_SECONDS,rolloverEstimate} from "../core/rollover-policy.js";
import {MAX_PROMPT_LENGTH,validatePrompt} from "../prompts/validation.js";
import {supportsManual,supportsStart,groupRows,filterRows,filterCommands,needsAttention,pruneSelection,positiveInteger,sessionPhase,sessionVisual,sessionOverview,sessionDetailMetrics,recordedSessionCount,canStart,targetOf,configOf} from "./model.js";
applySurface(document,chrome,globalThis);
const $=id=>document.getElementById(id);
const localize=createStaticLocale(document);
const t=text=>translate(language,text);
function renderDiagnostics(p){$("diagnostic-enabled").indeterminate=p.unavailable===true;$("diagnostic-enabled").checked=p.enabled===true;$("diagnostic-status").textContent=p.unavailable?t("Tanılama kullanılamıyor"):t("Yerel olay: ")+p.count;}
function renderProtection(p){$("system-awake").indeterminate=false;$("system-awake").checked=p.enabled;const labels={OFF:"Kapalı",REQUESTED:"Sistem uyanıklığı istendi",UNAVAILABLE:"Destek/izin yok",RELEASE_UNVERIFIED:"Güç bırakma doğrulanamadı"};$("protection-status").textContent=t("Korunan sekme: ")+p.protectedTabs+" · "+t(labels[p.powerStatus]??"Bilinmiyor")+(p.fault?" · "+t("Koruma doğrulanamadı; Edge sekme/enerji ayarını kontrol edin."):"");$("protection-detail").textContent=$("protection-status").textContent;}
function protectionUnknown(){$("system-awake").indeterminate=true;$("protection-status").textContent=t("Bilinmiyor");$("protection-detail").textContent=t("Bilinmiyor")}
async function readProtection(){try{renderProtection(await api("ui.protection.status"))}catch(e){protectionUnknown();throw e}}
async function readDiagnostics(){try{renderDiagnostics(await api("ui.diagnostics.status"))}catch(e){renderDiagnostics({unavailable:true});throw e}}
let windowId=null;
void configureWindowTools(document,chrome).then(id=>{windowId=id});
const names={IDLE:"Başlatılmadı",READY:"Yerel oturum hazır",WAITING:"Bekleme",AWAITING_EVIDENCE:"Kanıt bekleniyor",PAUSED:"Duraklatıldı",STOPPED:"Durduruldu",COMPLETE:"Tamamlandı",INTERVENTION_REQUIRED:"Müdahale gerekiyor",UNKNOWN_STATE:"Kimlik/durum bilinmiyor"};
const errors={POWER_PERMISSION_DENIED:"Güç koruması izni verilmedi. Mevcut tercih yeniden kontrol edildi.",PROTECTION_UNAVAILABLE:"Destek/izin yok",PROTECTION_STORAGE_ERROR:"Koruma doğrulanamadı; Edge sekme/enerji ayarını kontrol edin.",POWER_RELEASE_UNVERIFIED:"Güç bırakma doğrulanamadı",DIAGNOSTICS_UNAVAILABLE:"Tanılama kullanılamıyor",BACKUP_TOO_LARGE:"Yedek 512 KiB sınırını aşıyor.",BACKUP_READ_FAILED:"Yedek dosyası okunamadı. Önceki metin korundu; yeniden önizleyin.",INVALID_BACKUP:"Yedek geçerli JSON değil.",UNSUPPORTED_BACKUP:"Yedek biçimi veya sürümü desteklenmiyor.",INVALID_RECORD:"Kayıt biçimi geçersiz.",IMPORT_CONFIRMATION_REQUIRED:"Yedeği uygulamadan önce yeniden önizleyin.",LIVE_PROBE_UNAVAILABLE:"Canlı kontrol okunamadı; sohbeti açıp yeniden kontrol edin.",SESSION_IDENTITY_CONFLICT:"Yerel sohbet kimliği uyuşmuyor; kayıt inceleme gerektiriyor.",SESSION_STALE:"Oturum değişti; listeyi yenileyin.",SESSION_NOT_FOUND:"Oturum bulunamadı; listeyi yenileyin.",SESSION_CONFIRMATION_REQUIRED:"İşlem için açık kullanıcı onayı gerekiyor.",WRITE_UNVERIFIED:"Yerel yazım doğrulanamadı; ilerlemeden önce kaydı kontrol edin.",WRITE_CONFLICT:"Yerel kayıt çakışması; mevcut veriyi kontrol edin.",SETTINGS_TOO_LARGE:"Yerel kayıt kapasitesi doldu; mevcut veriyi koruyarak ayarları inceleyin.",CONVERSATION_LENGTH_LIMIT:"Sohbet uzunluk sınırı; oturumu inceleyin.",UNKNOWN_LIMIT:"Limit türü bilinmiyor; oturum durdu.",ROLLOVER_PENDING:"Sohbet devri bekliyor.",ROLLOVER_UNCERTAIN:"Devir kesildi. Yeni hedefi yeniden doğrulayın.",ROLLOVER_STALE:"Devir kaydı değişti. Yenileyin.",ROLLOVER_SCOPE_MISMATCH:"Sohbet kapsamı farklı.",ROLLOVER_TARGET_CONFLICT:"Hedef yeni veya boş bir oturum değil.",ROLLOVER_CAPACITY:"Devir kayıt kapasitesi doldu; mevcut oturum korundu.",INVALID_ROLLOVER:"Devir kaydı geçersiz.",ROLLOVER_UNAVAILABLE:"Sohbet devri bu geliştirme sürümünde kullanılamıyor.",ROLLOVER_REQUIRED:"Devir eşiğine ulaşıldı; oturum inceleme gerektiriyor.",TAB_SUSPENDED:"Sekme uykuya alındı. Tarayıcıda sekmeyi açıp oturumu açıkça sürdürün.",PANEL_UNAVAILABLE:"Yerel yan panel açılamadı. Ayrı sayfayı kullanın.",INVALID_NUMBER:"Geçerli pozitif tam sayı girin.",INVALID_TEXT:"Metin veya ad boş ya da geçersiz.",EMPTY_PROMPT:"Komut boş olamaz.",PROMPT_TOO_LONG:"Komut 4.000 karakter sınırını aşıyor.",COMMAND_STALE:"Ayar değişti. Önizlemeyi yenileyin ve tekrar deneyin.",PREVIEW_MISMATCH:"Önizleme değişti. Yeniden kontrol edin.",MISSING_COMMAND:"Komut bulunamadı; yeni komut seçin.",MODE_BLOCKED:"Bu mod kullanılamıyor. Manuel modu seçin.",PERMISSION_DENIED:"ChatGPT sekme erişim iznini kontrol edin.",TAB_CLOSED:"Sekme kapandı. Listeyi yenileyin.",IDENTITY_CHANGED:"Sohbet kimliği değişti. Yeniden seçin.",CONNECTION_LOST:"Tarayıcı bağlantısı kesildi. Yenileyin.",UNKNOWN_STATE:"Hedef doğrulanamadı. Sohbeti açıp yenileyin.",SESSION_HALTED:"Güvenlik durdurması etkin. Tümünü durdurup açıkça yeniden başlatın.",SESSION_EXISTS:"Bu sohbet için açık oturum var.",SESSION_REVIEW_REQUIRED:"Önceki oturum inceleme gerektiriyor.",INVALID_TRANSITION:"İşlem bu oturum durumunda kullanılamıyor.",UNDO_UNAVAILABLE:"Geri alınabilir düzenleme yok.",IMPORT_STALE:"Yedek önizlemesi eskidi; yeniden önizleyin.",CLIPBOARD_UNAVAILABLE:"Pano yazılamadı. Seçili metni elle kopyalayın.",RESTART_REQUIRES_USER:"Sekme yenilemesi veya yeniden başlatma sonrası açık sürdürme gerekli.",UNCERTAIN_OUTCOME:"Önceki sonuç belirsiz; kontrol edin.",STOPPED_UNCERTAIN:"Durduruldu; önceki sonuç belirsiz.",USAGE_LIMIT:"Kullanım sınırı; hizmeti kontrol edin.",CLOCK_CHANGED:"Saat değişti; oturumu inceleyin.",LEGACY_CHECKPOINT:"Eski kayıt; komut metni doğrulanamadı.",STORAGE_UNAVAILABLE:"Yerel kayıt doğrulanamadı."};
const labels={general:"Genel",development:"Geliştirme",audit:"Denetim",debug:"Hata giderme",performance:"Performans",release:"Nihai ürün",research:"Araştırma",fast:"Hızlı",balanced:"Dengeli",deep:"Derin",minimal:"En kısa",short:"Kısa",detailed:"Ayrıntılı",rootCause:"Kök neden",finalProduct:"Nihai ürün",necessaryTests:"Gerekli testler",noRepetition:"Tekrar yok",preserveWorking:"Çalışanı koru",evidence:"Kanıt"};
const areas=["sessions","commands","settings"];
let activeArea="sessions",selectionMode=false,discoveryFailed=false;
const narrow=()=>matchMedia("(max-width:767px)").matches;
const setDetail=open=>{$("sessions-view").dataset.detail=String(open)};
const focusList=()=>{const el=[...$("chats").querySelectorAll("[data-focus-key]")].find(x=>x.dataset.focusKey==="choose:"+primary&&!x.disabled);(el??$("search")).focus()};
const settingsCategories=["defaults","appearance","protection","feature","backup","diagnostic"];
let settingsCategory=null,latestPrefs=null;
let commandArea="library",editorId=null,editorOriginalName="",editorConflict=false;
let rows=[],selected=new Set(),primary=null,view=null,library=null,editorRevision=null,editorOriginal=null,language="tr",preview=null,displayedText="",builderPreview=null,builderOptions=null,batch=null,backupToken=null,busy=false,refreshQueued=false,invalidSettings=false,epoch=0,previewEpoch=0;
let stopping=false,stopNotice="idle",viewStale=true,backupEpoch=0,backupText=null;
const isBusy=()=>busy||stopping;
const authorityBlocked=()=>viewStale||stopNotice==="failed";
const row=()=>rows.find(r=>r.key===primary);
const chatType=r=>t(r?.chatType==="normal"?"Normal sohbet":r?.chatType==="project"?"Proje sohbeti":"Tür bilinmiyor");
const automaticAvailable=()=>view?.capabilities?.automatic==="EXPERIMENTAL";
const liveAvailable=()=>view?.capabilities?.confirmed==="EXPERIMENTAL";
const manualAvailable=()=>view?.capabilities?.manualRollover==="AVAILABLE";
const rolloverFields=["rollover-enabled","rollover-length","rollover-turns","rollover-interval","rollover-time","rollover-seconds","rollover-method"];
const handoff=()=>view?.handoffs?.find(h=>h.operationId===$("handoff-source").value);
const candidate=()=>handoff()?.candidates.find(c=>String(c.tabId)===$("handoff-candidate").value);
const stopForLimit=()=>["quota","unknown"].includes($("rollover-limit-kind").value);
const numericFields=["turn-limit","delay","rollover-interval","rollover-seconds"];
function clearNumericErrors(){for(const id of numericFields)$(id).removeAttribute("aria-invalid")}
function clearHandoffChecks(){for(const id of ["handoff-new","handoff-context","handoff-safe"])$(id).checked=false}
function renderHandoffCandidates(){const h=handoff();options("handoff-candidate",[["",t("Yeni hedef seçin")],...(h?.candidates??[]).map(c=>[String(c.tabId),(c.title||t("Başlıksız sohbet"))+" · "+c.chatKey.slice(-12)])],"");clearHandoffChecks();}
function renderHandoffs(){const h=view?.handoffs??[],old=$("handoff-source").value; $("handoff-panel").hidden=!h.length;$("pending-handoff").hidden=!h.length||activeArea==="sessions";options("handoff-source",[["",t("Devir kaydı seçin")],...h.map(x=>[x.operationId,x.sourceKey.slice(-12)+" · "+x.count+"/"+x.turnLimit+" · "+t(names[x.phase]??x.phase)+(x.reason&&x.reason!=="NONE"?" · "+t(errors[x.reason]??x.reason):"")])],h.some(x=>x.operationId===old)?old:h.length===1?h[0].operationId:"");renderHandoffCandidates();}
const visible=()=>filterRows(rows,$("search").value,$("chat-filter").value,language);
function rowStatus(r){return r.scopeMatchesSession===false?"Sohbet kapsamı farklı.":r.session?.halted?"Güvenlik durdurması etkin":r.status==="TAB_SUSPENDED"?"Sekme uykuya alındı":names[sessionPhase(r)]??"Bilinmiyor"}
function say(s){$("status").textContent=s}
function renderStopNotice(){
 const el=$("stop-state"),message=stopNotice==="pending"?"Durdurma doğrulanıyor…":stopNotice==="failed"?"Durdurma doğrulanamadı. Tümünü durdurmayı yeniden deneyin.":stopNotice==="verified"?"Son toplu durdurma doğrulandı.":"";
 el.hidden=!message;el.dataset.state=stopNotice;
 const text=message?t(message):"";if(el.textContent!==text)el.textContent=text;
}
function problem(e){const code=e?.message??"UNKNOWN_STATE";$("error-text").textContent=t(errors[code]??"İşlem tamamlanamadı. Durumu kontrol edip yeniden deneyin.");$("error-code").textContent=code;$("error").hidden=false}
async function api(type,fields={}){const r=await chrome.runtime.sendMessage({version:1,type,...fields});if(!r?.ok){const e=Error(r?.error??"CONNECTION_LOST");if(type==="ui.protection.set"&&r?.data)e.protection=r.data;throw e}return r.data}
function option(value,text){const x=document.createElement("option");x.value=value;x.textContent=text;return x}
function options(id,items,value){const el=$(id);el.replaceChildren(...items.map(([v,t])=>option(v,t)));if(items.some(([v])=>v===value))el.value=value}
function btn(label,fn,cls=""){const b=document.createElement("button");b.type="button";b.textContent=label;b.className=cls;b.addEventListener("click",fn);return b}
function textNode(tag,text,cls=""){const n=document.createElement(tag);n.textContent=text;n.className=cls;return n}
function setDisabled(id,value){$(id).disabled=!!value}
function closeBatch(){batch=null;$("batch-panel").hidden=true}
// Navigation is presentation-only. Hidden selection and transaction previews are discarded.
function showArea(area){
 if(isBusy()||!areas.includes(area)||area===activeArea)return;
 if(activeArea==="sessions"){selectionMode=false;selected.clear();closeBatch();clearHandoffChecks();$("rollover-safe").checked=false;selectionChanged();renderList()}
 if(activeArea==="settings"){invalidateBackup();settingsCategoryView(null,{focus:false})}
 activeArea=area;
 for(const name of areas){
  $(name+"-view").hidden=name!==area;
  if(name===area)$("nav-"+name).setAttribute("aria-current","page");
  else $("nav-"+name).removeAttribute("aria-current");
 }
 $("pending-handoff").hidden=area==="sessions"||!(view?.handoffs?.length);
 controls();
}
// Category navigation is local; only opening diagnostics requests its current status.
function settingsCategoryView(category,{focus=true}={}){
 if(category!==null&&!settingsCategories.includes(category))return;
 const previous=settingsCategory;
 if(previous==="backup"&&category!==previous)invalidateBackup();
 settingsCategory=category;
 $("settings-index").hidden=category!==null;$("settings-back").hidden=category===null;
 for(const name of settingsCategories){
  const panel=$(name+"-panel"),active=name===category;
  panel.hidden=!active;
  if(panel.tagName==="DETAILS")panel.open=active;
 }
 controls();
 if(focus&&activeArea==="settings"){
  if(category===null)$(previous?"settings-"+previous:"settings-defaults").focus();
  else {
   const target=category==="defaults"?$("defaults-heading"):$(category+"-panel").querySelector("summary");
   target?.focus();
  }
 }
}
function renderDefaults(){
 const d=latestPrefs?.defaults;
 if(!d)return;
 const c=library?.items.find(x=>x.id===d.commandId);
 $("default-command-value").textContent=c?((c.code?c.code+" — ":"")+c.name):t("Eksik komut — yeniden seçin");
 $("default-turns-value").textContent=String(d.turnLimit);
 $("default-delay-value").textContent=String(d.delaySeconds);
 $("default-mode-value").textContent=t(d.mode==="manual"?"Manuel":d.mode==="confirm"?"Onaylı":"Otomatik");
 $("default-sound-value").textContent=t(d.sound?"Etkin":"Kapalı");
 const p=d.rollover;
 $("default-rollover-value").textContent=!p.enabled?t("Kapalı"):[t("Etkin"),t(p.method==="confirm"?"Kullanıcı kontrollü":"Otomatik — kullanılamıyor"),...(p.length?[t("Sohbet uzunluğu koşulu")]:[]),...(p.turns?[p.turnInterval+t(" tur")]:[]),...(p.time?[p.seconds+t(" sn")]:[])].join(" · ");
}
function openDefaultTarget(){
 if(isBusy()||!row()?.chatKey)return;
 showArea("sessions");setDetail(true);$("advanced-chat").open=true;controls();
 $("target-heading").focus();
}
function selectionChanged(v=visible()){selected=pruneSelection(selected,v);closeBatch();$("selection-count").textContent=selected.size+t(" seçili");controls(v)}
function updateFilteredList(){const v=visible();closeBatch();renderList(v);selectionControls(v)}
// Cache only rendered rows that are still visible. Identity includes the exact
// tab target so a replacement cannot keep an obsolete focus handler.
const renderedRows=new Map();
function renderList(v=visible()){
 const list=$("chats"),scroll=list.scrollTop,focused=document.activeElement?.dataset?.focusKey;
 selected=pruneSelection(selected,v);
 $("selection-count").textContent=selected.size+t(" seçili");
 renderSessionOverview(v.length);
 $("empty").hidden=v.length>0;
 $("empty").textContent=t(discoveryFailed||view?.offline?"Sohbet listesi doğrulanamadı. Yenileyin.":rows.length?"Eşleşen sohbet yok.":"Tanımlı sohbet yok. ChatGPT'de mevcut bir sohbet açıp yenileyin.");
 const keep=new Set(v.map(r=>r.key));
 for(const [key,entry] of renderedRows)if(!keep.has(key)){entry.item.remove();renderedRows.delete(key)}
 let cursor=list.firstElementChild;
 // Insert each contiguous group once; filtered-out rows are still destroyed.
 const pending=document.createDocumentFragment();
 for(const r of v){
  const s=r.session,visual=sessionVisual(r),meterVisible=!!visual.progress&&!view?.offline&&!discoveryFailed;
  const signature=JSON.stringify([language,r.tabId,r.chatKey,r.title,r.favorite,r.views,chatType(r),rowStatus(r),s?.reason,s?.count,s?.turnLimit,visual.tone,meterVisible,visual.progress]);
  let entry=renderedRows.get(r.key);
  if(!entry||entry.signature!==signature){
  if(entry){if(cursor===entry.item)cursor=cursor.nextElementSibling;entry.item.remove()}
  const item=document.createElement("div");item.className="chat-row";
  const checkbox=document.createElement("input");checkbox.type="checkbox";checkbox.setAttribute("aria-label",(r.title||t("Sohbet"))+t(" seç"));checkbox.dataset.focusKey="select:"+r.key;
  checkbox.addEventListener("change",()=>{if(checkbox.checked)selected.add(r.key);else selected.delete(r.key);selectionChanged()});
  const choose=btn((r.favorite?"★ ":"")+(r.title||t("Başlıksız sohbet")),()=>chooseTarget(r.key));choose.title=r.title;choose.dataset.focusKey="choose:"+r.key;
  const focus=btn(t("Sekme"),()=>run(()=>api("ui.targets.focus",targetOf(r))),"chat-focus");focus.dataset.focusKey="focus:"+r.key;
  const info=textNode("div","","chat-info"),hasReason=!!s?.reason&&s.reason!=="NONE";
  // Plain metadata needs no nested layout box; keep extra blocks only for real records.
  const meta=hasReason||meterVisible?textNode("div","","chat-meta"):info,state=textNode("span",t(rowStatus(r)),"chat-state");
  state.dataset.tone=visual.tone;
  meta.append(document.createTextNode(chatType(r)+" · "),state);
  if(s){
   const recorded=recordedSessionCount(s);
   meta.append(document.createTextNode(" · "),textNode("span",recorded?recorded.count+"/"+recorded.limit:t("Bilinmiyor"),"chat-record-count"));
  }
  if(r.views>1)meta.append(document.createTextNode(" · "+r.views+t(" sekme")));
  if(meta!==info)info.append(meta);
  if(hasReason)info.append(textNode("span",t(errors[s.reason]??s.reason),"chat-reason"));
  if(meterVisible){
   const meter=document.createElement("progress");meter.className="chat-progress";meter.max=visual.progress.limit;meter.value=visual.progress.count;
   // The visible numeric record remains the accessible description; no extra focus target or live announcement.
   meter.setAttribute("aria-hidden","true");info.append(meter);
  }
  item.append(checkbox,choose,focus,info);
  entry={signature,item,checkbox,choose,focus};renderedRows.set(r.key,entry);
  }
  const {item,checkbox,choose,focus}=entry,attention=String(needsAttention(r)),current=String(primary===r.key),disabled=!r.chatKey||isBusy(),checked=selected.has(r.key);
  if(item.dataset.attention!==attention)item.dataset.attention=attention;
  if(item.getAttribute("aria-current")!==current)item.setAttribute("aria-current",current);
  if(checkbox.hidden===selectionMode)checkbox.hidden=!selectionMode;
  if(checkbox.checked!==checked)checkbox.checked=checked;
  for(const control of [checkbox,choose,focus])if(control.disabled!==disabled)control.disabled=disabled;
  if(item!==cursor)pending.append(item);
  else{
   if(pending.firstChild)list.insertBefore(pending,cursor);
   cursor=item.nextElementSibling;
  }
 }
 if(pending.firstChild)list.insertBefore(pending,cursor);
 if(list.scrollTop!==scroll)list.scrollTop=scroll;
 if(focused&&document.activeElement?.dataset?.focusKey!==focused){
  const colon=focused.indexOf(":"),kind=focused.slice(0,colon),entry=renderedRows.get(focused.slice(colon+1)),el=kind==="select"?entry?.checkbox:kind==="choose"?entry?.choose:kind==="focus"?entry?.focus:null;
  if(el&&!el.disabled&&el.getClientRects().length)el.focus({preventScroll:true});
 }
}
function renderTargetRecord(verified){
 const r=row(),s=r?.session,metrics=sessionDetailMetrics(r,verified);
 const set=(id,value,hidden=false)=>{const el=$(id);if(el.textContent!==value)el.textContent=value;if(el.hidden!==hidden)el.hidden=hidden};
 const phase=r?chatType(r)+" · "+(view?.offline?t("Çevrimdışı — "):"")+(s?.halted&&r.scopeMatchesSession===false?t("Güvenlik durdurması — "):"")+t(rowStatus(r)):"";
 set("target-record-phase",phase);
 const count=s?t(metrics.current?"Yerel kayıt: ":"Son yerel kayıt: ")+(metrics.count===null?t("Bilinmiyor"):metrics.count+"/"+metrics.limit):"";
 set("target-record-count",count,!s);
 set("target-record-wait",metrics.remainingSeconds===null?"":t("Kayıtlı kalan bekleme: ")+metrics.remainingSeconds+t(" sn"),metrics.remainingSeconds===null);
 const reason=s?.reason&&s.reason!=="NONE"?t(errors[s.reason]??s.reason):"";
 const guidance=s?.phase==="INTERVENTION_REQUIRED"?t("Yenileme bu durumu kaldırmaz. Önceki sonucu inceleyin; gerekiyorsa belirsiz oturumu açıkça terk edin."):"";
 set("target-record-reason",[reason,guidance].filter(Boolean).join(" · "),!reason&&!guidance);
}
function renderSessionOverview(visibleCount){
 const overview=sessionOverview(rows,!viewStale&&!discoveryFailed&&view?.offline!==true&&view!==null);
 const workspace=$("sessions-view"),note=$("session-record-note"),heading=$("chat-count");
 const state=overview?"verified":"stale";
 renderTargetRecord(!!overview);
 if(workspace.dataset.recordState!==state)workspace.dataset.recordState=state;
 const message=t(rows.length?"Son kayıtlar gösteriliyor; güncel oturum durumu doğrulanmadı.":"Oturum durumu henüz doğrulanmadı.");
 if(note.textContent!==message)note.textContent=message;
 if(note.hidden!==!!overview)note.hidden=!!overview;
 const n=overview?(visibleCount??visible().length):null;
 const count=overview?"("+n+(n!==rows.length?"/"+rows.length:"")+")":"("+t("Bilinmiyor")+")";
 if(heading.textContent!==count)heading.textContent=count;
 for(const [id,key] of [["overview-active","active"],["overview-attention","attention"]]){
  const el=$(id),value=overview?String(overview[key]):t("Bilinmiyor");
  if(el.textContent!==value)el.textContent=value;
  const state=overview?(overview[key]>0?key:"neutral"):"unknown";
  if(el.dataset.state!==state)el.dataset.state=state;
 }
}
// Filtering changes only visible rows, selection and batch previews. Do not
// rewrite unrelated command/editor/permission controls on a search keystroke.
function selectionControls(v,r=row(),blocked=authorityBlocked(),offline=view?.offline===true){
 $("selection-mode").setAttribute("aria-pressed",String(selectionMode));
 $("clear-selection").hidden=!selectionMode||!selected.size;$("selection-count").hidden=!selectionMode;$("batch-toolbar").hidden=!selected.size;
 $("list-panel").dataset.selecting=String(selectionMode);
 const selectable=v.filter(r=>r.chatKey),allSelected=selectable.length>0&&selectable.every(r=>selected.has(r.key));
 setDisabled("selection-mode",isBusy()||!selectionMode&&!selectable.length);
 for(const id of ["batch-review","batch-pause","batch-stop"])setDisabled(id,isBusy()||!selected.size);
 setDisabled("batch-review",isBusy()||blocked||!selected.size);
 setDisabled("batch-copy",isBusy()||invalidSettings||!r?.chatKey||![...selected].some(k=>k!==primary));
 $("batch-copy").textContent=r?t("Ayarı kopyala (")+[...selected].filter(k=>k!==primary).length+t(" hedef)"):t("Ayarı seçililere kopyala");$("batch-copy").title=r?t("Kaynak: ")+(r.title||t("Seçili sohbet"))+t("; hedef: işaretli diğer sohbetler; komut, tur, gecikme, mod, ses ve devir tercihi"):t("Önce kaynak sohbet seçin");
 $("batch-copy-note").textContent=r&&[...selected].some(k=>k!==primary)?t("Kaynak: ")+(r.title||t("Seçili sohbet"))+t(" · İşaretli diğer sohbetlere komut, tur, gecikme, mod, ses ve devir tercihi kopyalanır."):"";
 setDisabled("batch-start",isBusy()||blocked||offline||!batch);setDisabled("select-all",isBusy()||!selectable.length||allSelected);setDisabled("clear-selection",isBusy()||!selected.size);
}
function controls(v=visible(),updateOverview=true){
 if(updateOverview)renderSessionOverview(v.length);
 const r=row(),phase=sessionPhase(r),offline=view?.offline===true,halted=r?.session?.halted===true,wrongScope=r?.scopeMatchesSession===false,blocked=authorityBlocked();
 renderStopNotice();
 $("target-panel").hidden=!r;if(!r)setDetail(false);
 selectionControls(v,r,blocked,offline);
 for(const id of ["chat-filter","back-to-list"])setDisabled(id,isBusy());
 setDisabled("live-probe",isBusy()||offline||!r?.chatKey);
 $("live-send-panel").hidden=!liveAvailable()||r?.session?.settings?.mode!=="confirm";
 setDisabled("live-send",isBusy()||blocked||offline||halted||wrongScope||phase!=="READY"||!r?.active||r?.session?.settings?.mode!=="confirm"||!displayedText);
 const option=$("session-mode").querySelector('option[value="confirm"]');option.disabled=!liveAvailable();option.textContent=t(liveAvailable()?"Onaylı — deneysel":"Onaylı — kullanılamıyor");
 const autoOption=$("session-mode").querySelector('option[value="auto"]');autoOption.disabled=!automaticAvailable();autoOption.textContent=t(automaticAvailable()?"Otomatik — deneysel":"Otomatik — kullanılamıyor");
 $("auto-feature").disabled=isBusy();$("confirmed-feature").disabled=isBusy();
 $("mode").textContent=t(automaticAvailable()?"Deneysel otomatik devam açık · Otomatik devir kapalı.":liveAvailable()?"Manuel hazırlama · Deneysel onaylı gönderim · Otomatik devam kapalı.":"Manuel hazırlama · Onaylı / otomatik devam kullanılamıyor. Gönderim ve yanıt durumu doğrulanmaz.");
 for(const id of ["command","turn-limit","delay","session-mode","sound","favorite-chat","variant","focus","reset"])setDisabled(id,isBusy()||!r?.chatKey);
 setDisabled("set-defaults",isBusy()||invalidSettings||!r?.chatKey);
 setDisabled("defaults-edit",isBusy()||!r?.chatKey);
 $("defaults-target-note").textContent=r?.chatKey?t("Seçili sohbet")+": "+(r.title||t("Başlıksız sohbet")):t("Önce Oturumlar alanında bir sohbet seçin.");
 for(const name of settingsCategories)setDisabled("settings-"+name,isBusy());
 setDisabled("settings-back",isBusy());
 setDisabled("start",isBusy()||blocked||offline||invalidSettings||!canStart(r,manualAvailable(),liveAvailable(),automaticAvailable())||!preview||preview.status!=="READY");
 setDisabled("pause",isBusy()||!["READY","WAITING","AWAITING_EVIDENCE"].includes(phase));
 setDisabled("resume",isBusy()||blocked||offline||halted||wrongScope||phase!=="PAUSED"||!!r?.session?.rolloverPending||!supportsStart(r?.session?.settings,manualAvailable(),liveAvailable(),automaticAvailable())||r?.session?.settings?.mode==="auto"&&!r.active);
 const p=r?.settings?.rollover,active=r?.session?.settings?.rollover;
 $("rollover-unavailable").hidden=!(p?.enabled&&!supportsManual(r.settings,manualAvailable())||active?.enabled&&!supportsManual(r.session.settings,manualAvailable()));
 for(const id of rolloverFields)setDisabled(id,isBusy()||!r?.chatKey||id!=="rollover-enabled"&&!$("rollover-enabled").checked);
 $("rollover-interval-box").hidden=!$("rollover-enabled").checked||!$("rollover-turns").checked;
 $("rollover-seconds-box").hidden=!$("rollover-enabled").checked||!$("rollover-time").checked;
 $("rollover-actions").hidden=!manualAvailable()||phase!=="READY"||active?.enabled!==true||active?.method!=="confirm";
 $("rollover-begin").textContent=t(stopForLimit()?"Limit nedeniyle durdur":"Devir için duraklat");
 setDisabled("rollover-begin",isBusy()||blocked&&!stopForLimit()||offline||halted||wrongScope||!manualAvailable()||phase!=="READY"||active?.enabled!==true||active?.method!=="confirm"||!!r?.session?.rolloverPending||!stopForLimit()&&(invalidSettings||!$("rollover-safe").checked));
 setDisabled("rollover-safe",isBusy()||phase!=="READY"||active?.enabled!==true||stopForLimit());
 setDisabled("rollover-limit-kind",isBusy()||phase!=="READY"||active?.enabled!==true);
 for(const id of ["handoff-source","handoff-candidate","handoff-new","handoff-context","handoff-safe"])setDisabled(id,isBusy());
 setDisabled("handoff-commit",isBusy()||blocked||offline||!handoff()||!candidate()||!["handoff-new","handoff-context","handoff-safe"].every(id=>$(id).checked));
 setDisabled("handoff-cancel",isBusy()||!handoff());
 setDisabled("stop",isBusy()||!["READY","WAITING","AWAITING_EVIDENCE","PAUSED"].includes(phase)&&!r?.session?.rolloverPending);
 setDisabled("dismiss",isBusy()||phase!=="INTERVENTION_REQUIRED"||!r?.session?.id);
 setDisabled("copy",isBusy()||blocked||wrongScope||r?.session?.settings?.mode!=="manual"||offline||halted||phase!=="READY"||!r?.session?.id);
 // Presentation follows phase; permission and transition checks remain unchanged above.
 $("start").hidden=!["IDLE","STOPPED","COMPLETE"].includes(phase);
 $("pause").hidden=!["READY","WAITING","AWAITING_EVIDENCE"].includes(phase);
 $("resume").hidden=phase!=="PAUSED";
 $("stop").hidden=!["READY","WAITING","AWAITING_EVIDENCE","PAUSED"].includes(phase)&&!r?.session?.rolloverPending;
 $("dismiss").hidden=phase!=="INTERVENTION_REQUIRED";
 $("copy-panel").hidden=phase!=="READY"||r?.session?.settings?.mode!=="manual";
 $("live-send-panel").hidden=$("live-send-panel").hidden||phase!=="READY";
 const primaryAction=!$("start").hidden?"start":!$("resume").hidden?"resume":!$("copy-panel").hidden?"copy":!$("live-send-panel").hidden?"live-send":!$("pause").hidden?"pause":null;
 for(const id of ["start","resume","copy","live-send","pause"])$(id).classList.toggle("primary",id===primaryAction);
 for(const id of ["backup-preview","backup-export","backup-file","backup-text","refresh","builder-reset","nav-library","nav-builder","library-search","library-filter","library-command","command-name","command-text","builder-task","builder-depth","builder-report","builder-extra","builder-name"])setDisabled(id,isBusy());
 for(const el of $("builder-principles").querySelectorAll("input"))el.disabled=isBusy();
 editorControls();builderControls();
 setDisabled("backup-apply",isBusy()||!backupToken);
 for(const id of ["diagnostic-enabled","diagnostic-clear","diagnostic-export"])setDisabled(id,isBusy());$("system-awake").disabled=isBusy();$("search").disabled=isBusy();for(const id of ["language","theme","font-scale","compact","visual-notifications"])setDisabled(id,isBusy());$("emergency").disabled=stopping;for(const area of areas)setDisabled("nav-"+area,isBusy());setDisabled("pending-handoff",isBusy());
}
function renderTarget(){
 const r=row();if(!r){preview=null;displayedText="";controls();return}
 const s=r.session,settings=r.settings,locked=!!s?.text&&!["STOPPED","COMPLETE"].includes(s.phase);
 $("variant-title").textContent=t(locked?"Sonraki başlangıç talimatı":"Talimat");$("preview-label").textContent=t(locked?"Oturumun sabit komutu":"Tam komut önizlemesi");
 $("target-heading").textContent=r.title||t("Seçili sohbet");
 // Detail status is rendered with the same freshness contract as the list in controls().
 const items=library.items.map(c=>[c.id,(library.favorites.includes(c.id)?"★ ":"")+(library.recent.includes(c.id)?"↶ ":"")+(c.code?c.code+" — ":"")+c.name]);
 if(!items.some(([k])=>k===settings.commandId))items.unshift([settings.commandId,t("Eksik komut — yeniden seçin")]);
 options("command",items,settings.commandId);
 $("turn-limit").value=String(settings.turnLimit);$("delay").value=String(settings.delaySeconds);$("session-mode").value=settings.mode;$("sound").checked=settings.sound;$("favorite-chat").checked=r.favorite;
 const rp=settings.rollover;
 $("rollover-enabled").checked=rp.enabled;$("rollover-length").checked=rp.length;$("rollover-turns").checked=rp.turns;$("rollover-interval").value=String(rp.turnInterval);$("rollover-time").checked=rp.time;$("rollover-seconds").value=String(rp.seconds);$("rollover-method").value=rp.method;
 const estimate=rp.enabled&&rp.turns?rolloverEstimate(settings.turnLimit,rp.turnInterval):null;
 $("rollover-summary").textContent=estimate?t("Yalnız tur bazlı tahmin: ")+estimate.chats+t(" sohbet, ")+estimate.rollovers+t(" devir; otomatik tetikleme henüz yok."):"";
 $("rollover-session").textContent=s?.settings?.rollover?.enabled?t("Segment: ")+s.segmentIndex+" · "+s.segmentCount+t(" tur")+" · "+t("Kalan: ")+s.remainingTurns:"";
 displayedText=locked?s.text:preview?.text??"";
 $("preview").value=displayedText;
 controls();
}
async function updatePreview(){
 const r=row(),ticket=++previewEpoch;preview=null;controls();if(!r)return;
 try{const p=await api("ui.targets.preview",{...targetOf(r),language,variant:$("variant").value});
 if(ticket!==previewEpoch||primary!==r.key)return;
 preview=p;renderTarget();if(p.status!=="READY")problem(Error("MISSING_COMMAND"))}catch(e){if(ticket===previewEpoch){renderTarget();problem(e)}}
}
function commandAreaView(area){
 if(isBusy()||!["library","builder"].includes(area))return;
 commandArea=area;
 for(const name of ["library","builder"]){
  const active=name===area,nav=$("nav-"+name),panel=$(name==="library"?"commands-panel":"builder-panel");
  panel.hidden=!active;if(active){panel.open=true;nav.setAttribute("aria-current","page")}else nav.removeAttribute("aria-current");
 }
}
const libId=()=>$("library-command").value;
const editedText=()=>{const original=editorOriginal;const input=$("command-text").value;return typeof original==="string"&&original.replace(/\r\n?/g,"\n")===input?original:input};
const editorDirty=()=>editorId!==null&&($("command-name").value!==editorOriginalName||editedText()!==editorOriginal);
const currentCommand=()=>library?.items.find(c=>c.id===editorId);
function editorControls(){
 const c=currentCommand(),dirty=editorDirty(),valid=!!$("command-name").value.trim()&&$("command-name").value.length<=100&&validatePrompt(editedText()).ok;
 $("command-length").textContent=editedText().length+" / "+MAX_PROMPT_LENGTH+" "+t("UTF-16 birimi");
 const status=editorConflict?"Kayıt değişti. Taslağı kopya olarak kaydedin veya güncel kaydı yükleyin.":!c?"Komut seçin.":dirty?"Kaydedilmemiş değişiklikler":c.kind==="custom"?"Kişisel komut":"Hazır komut · yalnız kopya düzenlenebilir";
 $("command-editor-status").dataset.state=editorConflict?"conflict":dirty?"dirty":"clean";
 $("command-editor-status").textContent=t(status)+(c&&library.defaultId===c.id?" · "+t("Varsayılan"):"")+(c&&library.favorites.includes(c.id)?" · "+t("Favori"):"")+(c&&library.recent.includes(c.id)?" · "+t("Son kullanılan"):"");
 setDisabled("command-new",isBusy()||!valid);
 setDisabled("command-edit",isBusy()||!valid||!dirty||editorConflict||c?.kind!=="custom");
 setDisabled("command-delete",isBusy()||editorConflict||dirty||c?.kind!=="custom");
 setDisabled("command-undo",isBusy()||editorConflict||dirty||c?.kind!=="custom");
 setDisabled("command-reload",isBusy()||!library||!dirty&&!editorConflict);
 $("command-favorite").textContent=t(c&&library.favorites.includes(c.id)?"Favoriden çıkar":"Favoriye ekle");
 setDisabled("command-favorite",isBusy()||!c);
 $("command-default").textContent=t(c&&library.defaultId===c.id?"Mevcut varsayılan":"Varsayılan yap");
 setDisabled("command-default",isBusy()||!c||library.defaultId===c.id);
 $("command-new").classList.toggle("primary",$("command-edit").disabled);
 $("command-edit").classList.toggle("primary",!$("command-edit").disabled);
}
function renderLibrary(keep=true){
 if(!library)return;
 const old=keep?editorId:library.defaultId;
 const existing=library.items.find(c=>c.id===old);
 const filtered=filterCommands(library,$("library-search").value,$("library-filter").value,language);
 const chosen=existing?.id??(editorDirty()&&old?old:filtered[0]?.id??library.items.find(c=>c.id===library.defaultId)?.id??library.items[0]?.id??"");
 const items=filtered.map(c=>[c.id,(library.favorites.includes(c.id)?"★ ":"")+(c.code?c.code+" — ":"")+c.name+(library.defaultId===c.id?" · "+t("Varsayılan"):"")]);
 if(chosen&&!items.some(([id])=>id===chosen))items.unshift([chosen,t("Filtre dışında seçili komut")+" · "+(existing?.name??editorOriginalName)]);
 options("library-command",items,chosen);
 $("library-count").textContent=filtered.length+" / "+library.items.length+" · "+t("Komutlar")+(filtered.length?"":" · "+t("Eşleşen komut yok."));
 if(editorId!==chosen||!editorDirty())loadLibraryForm();
 else {
  const c=currentCommand();
  editorConflict=!c||c.name!==editorOriginalName||c.text!==editorOriginal;
  // Do not adopt a changed source revision. Unrelated settings writes are not editor conflicts.
  if(!editorConflict)editorRevision=library.revision;
  editorControls();
 }
}
function loadLibraryForm(){
 const c=library?.items.find(x=>x.id===libId());
 editorId=c?.id??null;editorRevision=library?.revision??null;editorOriginal=c?.text??"";editorOriginalName=c?.name??"";editorConflict=false;
 $("command-name").value=editorOriginalName;$("command-text").value=editorOriginal;editorControls();
}
function selectLibraryCommand(){
 if(editorDirty()&&!window.confirm(t("Kaydedilmemiş komut değişiklikleri bırakılsın mı?"))){$("library-command").value=editorId;return}
 loadLibraryForm();
}
function reloadLibraryCommand(){
 if(!window.confirm(t("Kaydedilmemiş komut değişiklikleri bırakılsın mı?")))return;
 if(!library.items.some(c=>c.id===libId())){
  editorId=null;editorOriginal="";editorOriginalName="";editorConflict=false;
  renderLibrary(false);
 }else loadLibraryForm();
}
function selectCreatedCommand(id){
 editorId=null;$("library-search").value="";$("library-filter").value="all";renderLibrary(false);$("library-command").value=id;loadLibraryForm();
}
function renderAppearanceFields(prefs){
 $("language").value=prefs.language;$("theme").value=prefs.theme;$("font-scale").value=String(prefs.fontScale);$("compact").checked=prefs.compact;$("visual-notifications").checked=prefs.visualNotifications;
}
async function refresh(){
 viewStale=true;closeBatch();if(backupToken)invalidateBackup();$("live-probe-result").textContent="";
 preview=null;invalidSettings=true;controls();
 say(t("Durum okunuyor…"));
 try{
 const prefs=await api("ui.settings.read").catch(e=>{
  // A failed initial read cannot establish the current protection/diagnostic state.
  protectionUnknown();renderDiagnostics({unavailable:true});throw e;
 }),changed=language!==prefs.language;language=prefs.language;latestPrefs=prefs;
 if(changed)invalidateBuilder();
 localize(language);applyAppearance(document,prefs);
 try{await readProtection()}catch(e){problem(e)}
 try{const features=await api("ui.features.status");$("auto-feature").checked=features.automatic===true;$("confirmed-feature").checked=features.confirmed===true}catch(e){$("auto-feature").checked=false;$("confirmed-feature").checked=false;problem(e)}
 if(activeArea==="settings"&&settingsCategory==="diagnostic"&&$("diagnostic-panel").open)try{await readDiagnostics()}catch(e){problem(e)}
 renderAppearanceFields(prefs);
 if(changed){closeBatch();if(!$("error").hidden)problem(Error($("error-code").textContent));$("batch-results").replaceChildren();invalidateBackup();}

 let data;discoveryFailed=false;
 try{data=await api("ui.targets.list")}catch(e){discoveryFailed=true;problem(e);data={revision:null,rows:[],sessions:[],handoffs:[]};try{const local=await api("ui.sessions.list");data.handoffs=local.filter(s=>s.rolloverPending).map(s=>({sourceKey:s.chatKey,masterId:s.id,operationId:s.rolloverPending.id,phase:s.phase,reason:s.reason,count:s.count,turnLimit:s.turnLimit,candidates:[]}))}catch{}}
 view=data;renderHandoffs();$("rollover-safe").checked=false;$("rollover-limit-kind").value="none";library=await api("ui.commands.list",{language});renderDefaults();
 rows=groupRows(view);
 if(!rows.some(r=>r.key===primary&&r.chatKey)){setDetail(false);primary=rows.find(r=>r.chatKey)?.key??null;preview=null}
 invalidSettings=false;clearNumericErrors();renderList();renderLibrary();await updatePreview();renderTarget();if(builderOptions&&builderOptionsLanguage!==language)await resetBuilder(true);
 viewStale=discoveryFailed||view?.offline===true||refreshQueued||stopping;controls();
 say(viewStale?t("Sohbet listesi doğrulanamadı. Yenileyin."):"");
 }catch(e){
  // Do not retain a previous operation's success or a perpetual loading status.
  viewStale=true;say(t("Sohbet listesi doğrulanamadı. Yenileyin."));throw e;
 }
}
async function run(fn,{reload=true}={}){
 if(isBusy())return;
 const active=document.activeElement,focusKey=active?.dataset?.focusKey,focusId=active?.id;
 busy=true;controls();renderList();
 try{await fn();if(reload&&!stopping){refreshQueued=false;await refresh()}}
 catch(e){problem(e)}
 finally{busy=false;controls();renderList();if(document.activeElement===document.body){const restore=focusKey?[...$("chats").querySelectorAll("[data-focus-key]")].find(x=>x.dataset.focusKey===focusKey):focusId?$(focusId):null;if(restore&&!restore.disabled&&restore.getClientRects().length)restore.focus({preventScroll:true})}if(refreshQueued)requestRefresh()}
}
function chooseTarget(key){if(isBusy())return;setDetail(!selectionMode);$("live-probe-result").textContent="";$("rollover-safe").checked=false;$("rollover-limit-kind").value="none";invalidSettings=false;clearNumericErrors();primary=key;preview=null;closeBatch();renderList();renderTarget();void run(updatePreview,{reload:false}).then(()=>{if(activeArea==="sessions"&&primary===key&&!selectionMode){
 const heading=$("target-heading"),rect=heading.getBoundingClientRect(),clearance=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-clearance"))||0;
 if(narrow()||rect.top<clearance||rect.bottom>innerHeight)heading.focus();
 }})}
function saveTarget(){
 const r=row();if(!r)return;
 invalidSettings=true;preview=null;closeBatch();controls();
 void run(async()=>{
  let s;
  try{s={...r.settings,commandId:$("command").value,turnLimit:positiveInteger($("turn-limit").value),delaySeconds:positiveInteger($("delay").value,3,300),mode:$("session-mode").value,sound:$("sound").checked,rollover:{enabled:$("rollover-enabled").checked,length:$("rollover-length").checked,turns:$("rollover-turns").checked,turnInterval:$("rollover-enabled").checked&&$("rollover-turns").checked?positiveInteger($("rollover-interval").value):r.settings.rollover.turnInterval,time:$("rollover-time").checked,seconds:$("rollover-enabled").checked&&$("rollover-time").checked?positiveInteger($("rollover-seconds").value,1,MAX_ACTIVE_SECONDS):r.settings.rollover.seconds,method:$("rollover-method").value}}}
  catch(e){for(const [id,min,max] of [["turn-limit",1,Number.MAX_SAFE_INTEGER],["delay",3,300],["rollover-interval",1,Number.MAX_SAFE_INTEGER],["rollover-seconds",1,MAX_ACTIVE_SECONDS]]){try{positiveInteger($(id).value,min,max);$(id).removeAttribute("aria-invalid")}catch{$(id).setAttribute("aria-invalid","true")}}throw e}
  await api("ui.targets.saveChecked",{...targetOf(r),settings:s,favorite:$("favorite-chat").checked,revision:view.revision});invalidSettings=false;clearNumericErrors();closeBatch();
 });
}
function reportBatch(label,result){
 const target=$("batch-results");
 if(!result.length){target.replaceChildren();return}
 const title=textNode("h3",t(label),"batch-result-heading");
 const items=result.map(x=>{
  const item=textNode("div","","batch-result-row"),ok=x.ok===true;
  item.dataset.outcome=ok?"success":"error";
  item.append(textNode("span",(rows.find(r=>r.chatKey===x.chatKey)?.title)||x.chatKey,"batch-result-target"),
   textNode("span",ok?t("Yerel işlem başarılı"):t(errors[x.error]??"İşlem tamamlanamadı. Durumu kontrol edip yeniden deneyin."),"batch-result-state"));
  return item;
 });
 target.replaceChildren(title,...items);
}
async function perSelected(label,action){
 const items=visible().filter(r=>selected.has(r.key)),result=[];
 for(const r of items){
  try{await action(r);result.push({chatKey:r.chatKey,ok:true})}catch(e){result.push({chatKey:r.chatKey,ok:false,error:e.message})}
 }
 reportBatch(label,result);
}
async function clipboard(text,field){
 try{await navigator.clipboard.writeText(text);say(t("Komut panoya kopyalandı. Gönderim yapılmadı."))}
 catch{$(field).value=text;$(field).focus();$(field).select();throw Error("CLIPBOARD_UNAVAILABLE")}
}
function bind(id,event,fn){$(id).addEventListener(event,fn)}
for(const area of areas)bind("nav-"+area,"click",()=>showArea(area));
bind("pending-handoff","click",()=>{showArea("sessions");if(activeArea==="sessions"&&!$("handoff-panel").hidden)$("handoff-heading").focus()});
for(const name of settingsCategories)bind("settings-"+name,"click",()=>settingsCategoryView(name));
bind("settings-back","click",()=>settingsCategoryView(null));
bind("defaults-edit","click",openDefaultTarget);
const appearanceFields={language:()=>["language",$("language").value],theme:()=>["theme",$("theme").value],"font-scale":()=>["fontScale",Number($("font-scale").value)],compact:()=>["compact",$("compact").checked],"visual-notifications":()=>["visualNotifications",$("visual-notifications").checked]};
for(const id of Object.keys(appearanceFields))bind(id,"change",()=>{const [key,value]=appearanceFields[id]();return run(async()=>{try{await api("ui.settings.appearance",{appearance:{[key]:value}})}catch(e){if(latestPrefs)renderAppearanceFields(latestPrefs);try{await refresh()}catch{/* Keep the last verified controls and the original write error. */}throw e}})});
bind("auto-feature","change",()=>{const enabled=$("auto-feature").checked;if(enabled&&!window.confirm(t("Yazılı yetkinizin otomatik gönderimi kapsadığını, kullanım sınırlarının geçerli olduğunu ve deneysel durumu kabul ettiğinizi doğruluyor musunuz?"))){$("auto-feature").checked=false;return}let permission;try{permission=enabled?Promise.resolve(chrome.permissions.request({permissions:["scripting"]})).catch(()=>false):Promise.resolve(true)}catch{permission=Promise.resolve(false)}void run(async()=>{if(await permission!==true){$("auto-feature").checked=false;throw Error("PERMISSION_DENIED")}try{await api("ui.features.set",{enabled,confirmed:enabled})}catch(e){$("auto-feature").checked=false;throw e}})});
bind("confirmed-feature","change",()=>{const enabled=$("confirmed-feature").checked;if(enabled&&!window.confirm(t("Yazılı yetkinizin onaylı gönderimi kapsadığını, kullanım sınırlarının geçerli olduğunu ve deneysel durumu kabul ettiğinizi doğruluyor musunuz?"))){$("confirmed-feature").checked=false;return}let permission;try{permission=enabled?Promise.resolve(chrome.permissions.request({permissions:["scripting"]})).catch(()=>false):Promise.resolve(true)}catch{permission=Promise.resolve(false)}void run(async()=>{if(await permission!==true){$("confirmed-feature").checked=false;throw Error("PERMISSION_DENIED")}try{await api("ui.features.confirmedSet",{enabled,confirmed:enabled})}catch(e){$("confirmed-feature").checked=false;throw e}})});
bind("system-awake","change",()=>{
 const enabled=$("system-awake").checked;
 let permission;
 // Invoke native permission directly in the user gesture, and normalize both
 // synchronous exceptions and rejected promises before any asynchronous read.
 try{permission=enabled?Promise.resolve(chrome.permissions.request({permissions:["power"]})).catch(()=>false):Promise.resolve(true)}
 catch{permission=Promise.resolve(false)}
 void run(async()=>{
  if(await permission!==true){
   try{await readProtection()}catch{/* readProtection marks unknown */}
   throw Error("POWER_PERMISSION_DENIED");
  }
  try{renderProtection(await api("ui.protection.set",{enabled}))}
  catch(e){if(e.protection)renderProtection(e.protection);else protectionUnknown();throw e}
 },{reload:false});
});
bind("open-panel","click",()=>{void openNativePanel(chrome,windowId).catch(problem)});
bind("open-page","click",()=>{void openStandalone(chrome).catch(problem)});
// Window tools are initialized once from the actual document context.
bind("clear-error","click",()=>{$("error").hidden=true});
bind("refresh","click",()=>run(async()=>{}));
bind("live-probe","click",()=>{
 const r=row(),e=epoch;if(!r?.chatKey||isBusy())return;
 let permission;try{permission=chrome.permissions.request({permissions:["scripting"]})}catch{permission=Promise.resolve(false)}
 $("live-probe-result").textContent="";
 void run(async()=>{
  if(!await permission)throw Error("PERMISSION_DENIED");
  if(e!==epoch||primary!==r.key)throw Error("SESSION_HALTED");
  const p=await api("ui.targets.liveProbe",targetOf(r));
  if(e!==epoch||primary!==r.key)throw Error("SESSION_HALTED");
  const labels={GENERATING_HINT:"Yanıt üretiliyor olabilir.",SEND_CONTROL_ENABLED:"Gönderim kontrolü etkin görünüyor.",SEND_CONTROL_DISABLED:"Gönderim kontrolü devre dışı görünüyor.",UNKNOWN:"Canlı kontrol belirsiz."};
  const observations={MATCHING_SAMPLES:"İki kontrol örneği eşleşti.",GENERATION_CONTROL_CHANGED:"Yanıt üretim kontrolü değişti.",CONTROL_CHANGED:"Gönderim kontrolü değişti.",UNKNOWN:"Gözlem belirsiz."};
  $("live-probe-result").textContent=t(labels[p.state]??labels.UNKNOWN)+" "+t(observations[p.observation]??observations.UNKNOWN)+" "+t("Anlık ipucu; gönderim veya tamamlanma kanıtı değildir.");
 },{reload:false});
});
bind("search","input",updateFilteredList);
bind("chat-filter","change",updateFilteredList);
bind("selection-mode","click",()=>{selectionMode=!selectionMode;if(!selectionMode)selected.clear();selectionChanged();renderList()});
bind("back-to-list","click",()=>{setDetail(false);$("rollover-safe").checked=false;clearHandoffChecks();controls();focusList()});
bind("select-all","click",()=>{selectionMode=true;selected=new Set(visible().filter(r=>r.chatKey).map(r=>r.key));selectionChanged();renderList()});
bind("clear-selection","click",()=>{selected.clear();selectionChanged();renderList()});
bind("emergency","click",async()=>{
 if(stopping)return;
 stopping=true;stopNotice="pending";viewStale=true;epoch++;
 closeBatch();invalidateBackup();clearHandoffChecks();$("rollover-safe").checked=false;
 controls();renderList();
 try{await api("ui.sessions.emergencyStop");stopNotice="verified"}
 catch(e){stopNotice="failed";problem(e)}
 finally{
  stopping=false;refreshQueued=true;controls();renderList();
  // An overlapping operation may own the UI queue; never reopen on its old read.
  if(busy)requestRefresh();else await run(async()=>{});
 }
});
for(const id of ["command","turn-limit","delay","session-mode","sound","favorite-chat",...rolloverFields])bind(id,"change",saveTarget);
bind("variant","change",()=>{closeBatch();void run(updatePreview,{reload:false})});
bind("focus","click",()=>run(()=>api("ui.targets.focus",targetOf(row())),{reload:false}));
bind("start","click",()=>run(async()=>{const r=row(),p=preview;if(authorityBlocked()||!p||!canStart(r,manualAvailable(),liveAvailable(),automaticAvailable()))throw Error("INVALID_TRANSITION");await api("ui.targets.start",{...targetOf(r),config:configOf(p,language,$("variant").value)})}));
for(const action of ["pause","resume","stop","dismiss"])bind(action,"click",()=>run(async()=>{const r=row();if(action==="resume"&&authorityBlocked())throw Error("SESSION_HALTED");const confirmed=action==="dismiss"?window.confirm(t("Önceki belirsiz sonucu inceleyip oturumu terk etmek istediğinizi onaylıyor musunuz?")):action==="resume";if(action==="dismiss"&&!confirmed)return;await api("ui.targets.change",{...targetOf(r),id:r.session.id,action,confirmed})}));
bind("live-send","click",()=>{const r=row(),e=epoch,text=displayedText;if(!r?.active||isBusy()||authorityBlocked()||!text)return;let permission;try{permission=chrome.permissions.request({permissions:["scripting"]})}catch{permission=Promise.resolve(false)}void run(async()=>{if(!await permission)throw Error("PERMISSION_DENIED");if(e!==epoch||primary!==r.key)throw Error("SESSION_HALTED");await api("ui.targets.liveSend",{...targetOf(r),id:r.session.id,expectedText:text,confirmed:true})})});
bind("copy","click",()=>run(async()=>{if(authorityBlocked())throw Error("SESSION_HALTED");const e=epoch,r=row(),p=await api("ui.targets.prepare",{...targetOf(r),id:r.session.id,confirmed:true});if(e!==epoch||authorityBlocked())throw Error("SESSION_HALTED");if(p.delivery!=="NOT_SENT"||p.text!==displayedText)throw Error("PREVIEW_MISMATCH");await clipboard(p.text,"preview")},{reload:false}));
bind("rollover-safe","change",()=>controls());
bind("rollover-limit-kind","change",()=>{$("rollover-safe").checked=false;controls()});
bind("rollover-begin","click",()=>run(async()=>{const r=row(),e=epoch;if(!r?.session)throw Error("SESSION_CONFIRMATION_REQUIRED");const limitKind=$("rollover-limit-kind").value;if(stopForLimit()){await api("ui.targets.change",{...targetOf(r),id:r.session.id,action:"stop",confirmed:false});return}if(authorityBlocked()||!$("rollover-safe").checked)throw Error("SESSION_CONFIRMATION_REQUIRED");await api("ui.targets.rolloverReserve",{...targetOf(r),id:r.session.id,revision:view.revision,confirmed:true,safeState:true,limitKind});if(e!==epoch)throw Error("SESSION_HALTED")}));
bind("handoff-source","change",()=>{renderHandoffCandidates();controls()});
bind("handoff-candidate","change",()=>{clearHandoffChecks();controls()});
for(const id of ["handoff-new","handoff-context","handoff-safe"])bind(id,"change",()=>controls());
bind("handoff-commit","click",()=>run(async()=>{const h=handoff(),c=candidate(),e=epoch;if(authorityBlocked()||!h||!c||!["handoff-new","handoff-context","handoff-safe"].every(id=>$(id).checked))throw Error("SESSION_CONFIRMATION_REQUIRED");await api("ui.targets.rolloverCommit",{sourceKey:h.sourceKey,id:h.masterId,tabId:c.tabId,chatKey:c.chatKey,operationId:h.operationId,revision:view.revision,confirmed:true,newChat:true,contextReady:true,safeState:true});if(e!==epoch)throw Error("SESSION_HALTED");primary=c.chatKey;setDetail(true)}));
bind("handoff-cancel","click",()=>run(async()=>{const h=handoff();if(h)await api("ui.targets.rolloverCancel",{sourceKey:h.sourceKey,id:h.masterId,operationId:h.operationId})}));
bind("reset","click",()=>run(()=>api("ui.targets.reset",targetOf(row()))));
bind("set-defaults","click",()=>run(()=>api("ui.targets.setDefaults",{...targetOf(row()),expectedSettings:row().settings})));
bind("batch-review","click",()=>run(async()=>{if(authorityBlocked())throw Error("SESSION_HALTED");if(invalidSettings)throw Error("INVALID_NUMBER");
 const e=epoch,items=visible().filter(r=>selected.has(r.key)),prepared=[],skipped=[];
 for(const r of items){if(e!==epoch)return;try{if(r.settings.mode==="auto")throw Error("MODE_BLOCKED");if(!canStart(r,manualAvailable(),liveAvailable(),automaticAvailable()))throw Error("INVALID_TRANSITION");const variant=$("variant").value,p=await api("ui.targets.preview",{...targetOf(r),language,variant});if(p.status!=="READY")throw Error("MISSING_COMMAND");prepared.push({...targetOf(r),title:r.title,config:{...configOf(p,language,variant),expectedSettings:p.settings}})}catch(error){skipped.push({chatKey:r.chatKey,ok:false,error:error.message})}}
 reportBatch("Önizleme dışında kalanlar",skipped);
 if(e!==epoch||authorityBlocked())return;if(!prepared.length)throw Error("INVALID_TRANSITION");
 batch=prepared;$("batch-description").textContent=prepared.length+t(" sohbet için tam komut; diğer seçili sohbetler başlatılmayacak.");
 $("batch-items").replaceChildren(...prepared.map(x=>{const d=document.createElement("div"),field=document.createElement("textarea");field.readOnly=true;field.value=x.config.expectedText;field.setAttribute("aria-label",x.title+t(" komutu"));d.append(textNode("p",x.title+" · "+x.config.expectedSettings.turnLimit+t(" tur")),field);return d}));
 $("batch-panel").hidden=false;
},{reload:false}));
bind("batch-cancel","click",()=>{closeBatch();controls()});
bind("batch-start","click",()=>run(async()=>{if(authorityBlocked()||!batch)throw Error("SESSION_HALTED");if(invalidSettings)throw Error("INVALID_NUMBER");const items=batch.map(({title,...x})=>x);closeBatch();reportBatch("Yerel başlatma sonucu",await api("ui.targets.batchStart",{items}))}));
bind("batch-pause","click",()=>run(()=>perSelected("Duraklatma sonucu",r=>{if(!r.session?.id||!["READY","WAITING","AWAITING_EVIDENCE"].includes(r.session.phase))throw Error("INVALID_TRANSITION");return api("ui.targets.change",{...targetOf(r),id:r.session.id,action:"pause",confirmed:false})})));
bind("batch-stop","click",()=>run(async()=>{const keys=visible().filter(r=>selected.has(r.key)).map(r=>r.chatKey),out=await api("ui.targets.stopSelected",{keys});reportBatch("Durdurma sonucu",keys.map(chatKey=>{const state=out.find(x=>x.chatKey===chatKey);return {chatKey,ok:!!state&&["STOPPED","COMPLETE"].includes(state.phase),error:state?.reason&&state.reason!=="NONE"?state.reason:"SESSION_NOT_FOUND"}}))}));
bind("batch-copy","click",()=>run(async()=>{const source=targetOf(row()),expectedSettings={...row().settings};const result=[];for(const r of visible().filter(r=>selected.has(r.key)&&r.key!==primary)){try{await api("ui.targets.copyChecked",{source,targets:[targetOf(r)],expectedSettings});result.push({chatKey:r.chatKey,ok:true})}catch(e){result.push({chatKey:r.chatKey,ok:false,error:e.message})}}reportBatch("Ayar kopyalama sonucu",result)}));
bind("nav-library","click",()=>commandAreaView("library"));
bind("nav-builder","click",()=>commandAreaView("builder"));
bind("library-search","input",()=>renderLibrary());
bind("library-filter","change",()=>renderLibrary());
bind("library-command","change",selectLibraryCommand);
bind("command-reload","click",reloadLibraryCommand);
for(const id of ["command-name","command-text"])bind(id,"input",editorControls);
bind("command-new","click",()=>run(async()=>{const d=await api("ui.commands.create",{name:$("command-name").value,text:editedText()});await refresh();selectCreatedCommand(d.id)},{reload:false}));
bind("command-edit","click",()=>run(async()=>{await api("ui.commands.edit",{id:libId(),name:$("command-name").value,text:editedText(),revision:editorRevision});await refresh();loadLibraryForm()},{reload:false}));
bind("command-undo","click",()=>run(async()=>{await api("ui.commands.undo",{id:libId()});await refresh();loadLibraryForm()},{reload:false}));
bind("command-delete","click",()=>run(async()=>{if(!libId().startsWith("custom-"))throw Error("BUILTIN_IMMUTABLE");if(!window.confirm(t("Kişisel komut silinsin mi?")))return;await api("ui.commands.remove",{id:libId(),revision:editorRevision});await refresh();loadLibraryForm()},{reload:false}));
bind("command-favorite","click",()=>run(()=>api("ui.commands.favorite",{id:libId(),value:!library.favorites.includes(libId())})));
bind("command-default","click",()=>run(()=>api("ui.commands.default",{id:libId()})));
function builderConfig(){return {language,task:$("builder-task").value,depth:$("builder-depth").value,report:$("builder-report").value,principles:[...$("builder-principles").querySelectorAll("input:checked")].map(x=>x.value),extra:$("builder-extra").value}}
let builderTicket=0,builderTimer=null,builderOptionsLanguage=null;
function builderControls(){
 if(!$("builder-length"))return;
 setDisabled("builder-copy",isBusy()||!builderPreview);
 setDisabled("builder-save",isBusy()||!builderPreview||!$("builder-name").value.trim()||$("builder-name").value.length>100);
 $("builder-length").dataset.state=builderPreview?"ready":"stale";
 $("builder-length").textContent=builderPreview?builderPreview.text.length+" / "+MAX_PROMPT_LENGTH+" "+t("UTF-16 birimi"):t("Önizleme güncel değil.");
}
function invalidateBuilder(){
 if(builderTimer!==null){clearTimeout(builderTimer);builderTimer=null}
 builderTicket++;builderPreview=null;$("builder-output").value="";$("builder-warnings").textContent="";builderControls();
}
function scheduleBuilder(){
 invalidateBuilder();builderTimer=setTimeout(()=>{builderTimer=null;void builderUpdate()},120);
}
async function builderUpdate(){
 invalidateBuilder();const ticket=builderTicket;
 if(builderOptionsLanguage!==language)return;
 try{const p=await api("ui.builder.preview",{config:builderConfig()});if(ticket!==builderTicket)return;builderPreview=p;$("builder-output").value=p.text;$("builder-warnings").textContent=p.warnings.map(w=>w.code==="READ_ONLY_PRINCIPLE_OMITTED"?t(labels[w.principle])+t(" salt okunur kapsamda atlandı."):t("Ek talimatın salt okunur kapsamını kontrol edin.")).join(" ")}
 catch(e){if(ticket===builderTicket){$("builder-output").value="";problem(e)}}
 finally{if(ticket===builderTicket)builderControls()}
}
async function resetBuilder(preserve=false){
 const draft=preserve?builderConfig():null;
 invalidateBuilder();const d=await api("ui.builder.defaults",{language});builderOptions=d.options;if(draft)d.config=draft;
 for(const [id,values,value] of [["builder-task",d.options.tasks,d.config.task],["builder-depth",d.options.depths,d.config.depth],["builder-report",d.options.reports,d.config.report]])options(id,values.map(x=>[x,t(labels[x]??x)]),value);
 $("builder-principles").replaceChildren(...d.options.principles.map(p=>{const l=document.createElement("label"),i=document.createElement("input");i.type="checkbox";i.value=p;i.checked=d.config.principles.includes(p);i.addEventListener("change",builderUpdate);l.append(i," "+t(labels[p]));return l}));
 $("builder-extra").value=d.config.extra;builderOptionsLanguage=language;await builderUpdate();
}
for(const id of ["builder-task","builder-depth","builder-report","builder-extra"])bind(id,"change",builderUpdate);
bind("builder-extra","input",scheduleBuilder);
bind("builder-name","input",builderControls);
bind("builder-reset","click",()=>run(()=>resetBuilder(false),{reload:false}));
bind("builder-copy","click",()=>run(async()=>{if(!builderPreview)throw Error("PREVIEW_MISMATCH");const p=await api("ui.builder.prepare",{config:builderConfig(),text:builderPreview.text,confirmed:true});await clipboard(p.text,"builder-output")},{reload:false}));
bind("builder-save","click",()=>run(async()=>{if(!builderPreview)throw Error("PREVIEW_MISMATCH");await api("ui.builder.save",{config:builderConfig(),text:builderPreview.text,name:$("builder-name").value,confirmed:true})}));
function invalidateBackup(){backupEpoch++;backupToken=null;backupText=null;$("backup-summary").textContent="";controls()}
bind("backup-text","input",invalidateBackup);
bind("backup-file","change",()=>run(async()=>{const file=$("backup-file").files[0];if(!file)return;invalidateBackup();if(file.size>512*1024)throw Error("BACKUP_TOO_LARGE");let text;try{text=await file.text()}catch{throw Error("BACKUP_READ_FAILED")}$("backup-text").value=text},{reload:false}));
bind("diagnostic-panel","toggle",()=>{if(activeArea==="settings"&&settingsCategory==="diagnostic"&&$("diagnostic-panel").open)void run(readDiagnostics,{reload:false})});
async function mutateDiagnostics(type,fields={}){
 try{renderDiagnostics(await api(type,fields))}
 catch(e){renderDiagnostics({unavailable:true});try{await readDiagnostics()}catch{}throw e}
}
bind("diagnostic-enabled","change",()=>run(()=>mutateDiagnostics("ui.diagnostics.set",{enabled:$("diagnostic-enabled").checked}),{reload:false}));
bind("diagnostic-clear","click",()=>run(()=>mutateDiagnostics("ui.diagnostics.clear"),{reload:false}));
bind("diagnostic-export","click",()=>run(async()=>{const data=await api("ui.diagnostics.export");if(data.unavailable)throw Error("DIAGNOSTICS_UNAVAILABLE");const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="orkestron-lite-diagnostics.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},{reload:false}));
bind("backup-export","click",()=>run(async()=>{const text=await api("ui.backup.export");$("backup-text").value=text;invalidateBackup();const url=URL.createObjectURL(new Blob([text],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="orkestron-lite-settings.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},{reload:false}));
bind("backup-preview","click",()=>run(async()=>{invalidateBackup();const ticket=backupEpoch,text=$("backup-text").value,p=await api("ui.backup.preview",{text});if(ticket!==backupEpoch||text!==$("backup-text").value)throw Error("IMPORT_STALE");backupToken=p.token;backupText=text;const s=p.summary;$("backup-summary").textContent=t("Ayarlar değiştirilecek. Sohbet: ")+s.currentChats+" → "+s.incomingChats+t("; komut: ")+s.currentCommands+" → "+s.incomingCommands+t("; çakışan sohbet/komut: ")+s.overlappingChats+"/"+s.overlappingCommands+t(". Mevcut oturum kayıtları korunur.")},{reload:false}));
bind("backup-apply","click",()=>run(async()=>{const token=backupToken,valid=!!token&&backupText===$("backup-text").value;invalidateBackup();if(!valid)throw Error("IMPORT_STALE");await api("ui.backup.apply",{token,confirmed:true})}));
// Event-driven refresh. Never overwrite an in-progress field edit or poll the page.
let refreshTimer=null;
function editing(){return !!document.activeElement?.matches("input:not([type=checkbox]),textarea:not([readonly]),select")}
function requestRefresh(){
 $("live-probe-result").textContent="";
 // Invalidate stale presentation immediately, even if a focused edit defers the read.
 viewStale=true;refreshQueued=true;renderSessionOverview();closeBatch();clearHandoffChecks();$("rollover-safe").checked=false;invalidateBackup();
 if(isBusy()||editing()||refreshTimer!==null)return;
 refreshTimer=setTimeout(()=>{
  refreshTimer=null;
  if(isBusy()||editing())return;
  refreshQueued=false;void run(async()=>{});
 },80);
}
document.addEventListener("focusout",()=>{if(refreshQueued)setTimeout(requestRefresh,0)});
const knownTab=id=>view?.rows?.some(r=>r.tabId===id);
const chatUrl=url=>typeof url==="string"&&/^https:\/\/(chatgpt\.com|chat\.openai\.com)\//.test(url);
chrome.storage?.onChanged?.addListener((changes,area)=>{if(area==="local"&&(changes["ol.settings"]||changes["ol.protection.v1"]||changes["ol.features.v1"]||changes["ol.features.confirmed.v1"]))requestRefresh()});
chrome.tabs?.onUpdated?.addListener((id,change,tab)=>{
 if((knownTab(id)||chatUrl(change?.url)||chatUrl(tab?.url))&&["url","pendingUrl","title","status","discarded","frozen"].some(k=>Object.hasOwn(change??{},k)))requestRefresh();
});
chrome.tabs?.onRemoved?.addListener(id=>{if(knownTab(id))requestRefresh()});
chrome.tabs?.onReplaced?.addListener((added,removed)=>{if(knownTab(removed))requestRefresh()});
chrome.permissions?.onRemoved?.addListener(requestRefresh);
chrome.permissions?.onAdded?.addListener(requestRefresh);
// Measure the actual sticky header, not a guessed fixed height. No polling.
const header=document.querySelector(".app-header"),brandRow=header.querySelector(".brand-row");
const syncHeaderClearance=()=>{const sticky=getComputedStyle(header).position==="sticky"?header:getComputedStyle(brandRow).position==="sticky"?brandRow:null;document.documentElement.style.setProperty("--header-clearance",sticky?Math.ceil(sticky.getBoundingClientRect().height+8)+"px":"0px")};
if(typeof ResizeObserver==="function"){const observer=new ResizeObserver(syncHeaderClearance);observer.observe(header);observer.observe(brandRow)}
globalThis.addEventListener("resize",syncHeaderClearance);syncHeaderClearance();
await run(async()=>{await refresh();loadLibraryForm();await resetBuilder()},{reload:false});

// Connectivity changes invalidate the local view and user attestations, never resume.
globalThis.addEventListener?.("online",requestRefresh);
globalThis.addEventListener?.("offline",requestRefresh);
