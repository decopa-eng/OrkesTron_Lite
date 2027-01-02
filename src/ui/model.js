const RANK={INTERVENTION_REQUIRED:0,READY:1,WAITING:1,AWAITING_EVIDENCE:1,PAUSED:2,STOPPED:4,COMPLETE:5,UNKNOWN_STATE:6};
export function groupRows(view){
 const sessions=new Map(view.sessions.map(s=>[s.chatKey,s]));
 const groups=new Map();
 for(const row of view.rows){
  const key=row.chatKey??"tab:"+row.tabId;
  const previous=groups.get(key);
  if(previous){
   previous.views++;
   const match=row.scopeMatchesSession!==false,prior=previous.scopeMatchesSession!==false;
   // Prefer a verified matching scope before considering the active tab.
   if(match&&!prior||match===prior&&row.active&&!previous.active)Object.assign(previous,{...row,key,views:previous.views,session:sessions.get(row.chatKey)});
   continue
  }
  groups.set(key,{...row,key,views:1,session:sessions.get(row.chatKey)});
 }
 const rank=r=>!r.chatKey?6:needsAttention(r)?0:r.session&&["INTERVENTION_REQUIRED","READY","WAITING","AWAITING_EVIDENCE","PAUSED"].includes(r.session.phase)?RANK[r.session.phase]:r.favorite?3:RANK[r.session?.phase]??4;
 return [...groups.values()].sort((a,b)=>rank(a)-rank(b)||a.tabId-b.tabId);
}
export function needsAttention(r){
 return !r?.chatKey||r.scopeMatchesSession===false||r.session?.halted===true||r.status==="TAB_SUSPENDED"||r.session?.phase==="INTERVENTION_REQUIRED";
}
// A read-only overview of grouped local rows, not provider activity.
// Never turn an unavailable or stale discovery into a reassuring zero.
export function sessionOverview(rows,verified){
 if(verified!==true||!Array.isArray(rows))return null;
 let active=0,attention=0;
 for(const row of rows){
  if(needsAttention(row))attention++;
  else if(["READY","WAITING","AWAITING_EVIDENCE"].includes(sessionPhase(row)))active++;
 }
 return {active,attention};
}

export function filterRows(rows,query,filter="all",language="tr"){
 const locale=language==="en"?"en":"tr";
 const q=query.trim().toLocaleLowerCase(locale);
 return rows.filter(r=>(!q||(r.title??"").toLocaleLowerCase(locale).includes(q))&&
  (filter==="all"||filter==="active"&&!needsAttention(r)&&["READY","WAITING","AWAITING_EVIDENCE"].includes(sessionPhase(r))||
   filter==="attention"&&needsAttention(r)||filter==="favorites"&&r.favorite===true));
}
export function pruneSelection(selected,visible){
 const keys=new Set(visible.filter(r=>r.chatKey).map(r=>r.key));
 return new Set([...selected].filter(k=>keys.has(k)));
}
export function positiveInteger(text,min=1,max=Number.MAX_SAFE_INTEGER){
 if(typeof text!=="string"||!/^[0-9]+$/.test(text))throw Error("INVALID_NUMBER");
 const n=Number(text);if(!Number.isSafeInteger(n)||n<min||n>max)throw Error("INVALID_NUMBER");return n;
}
export function sessionPhase(row){return row?.session?.phase??(row?.chatKey?"IDLE":"UNKNOWN_STATE")}
// Shared read-only count validation for rows and detail.
export function recordedSessionCount(s){
 return Number.isSafeInteger(s?.count)&&Number.isSafeInteger(s?.turnLimit)&&s.count>=0&&s.turnLimit>0&&s.count<=s.turnLimit?{count:s.count,limit:s.turnLimit}:null;
}
// Display only existing local records; this is never delivery or start authority.
export function sessionVisual(row){
 const phase=sessionPhase(row),attention=needsAttention(row),s=row?.session;
 const tone=attention?"danger":phase==="READY"?"ready":["WAITING","AWAITING_EVIDENCE","PAUSED"].includes(phase)?"waiting":phase==="COMPLETE"?"success":"neutral";
 const progress=!attention&&["READY","WAITING","AWAITING_EVIDENCE","PAUSED","STOPPED","COMPLETE"].includes(phase)?recordedSessionCount(s):null;
 return {tone,progress};
}

// Detail metrics are snapshots of local records, never a running clock.
export function sessionDetailMetrics(row,verified){
 const s=row?.session;
 const recorded=recordedSessionCount(s);
 const current=verified===true&&!needsAttention(row)&&sessionVisual(row).progress!==null;
 return {count:recorded?.count??null,limit:recorded?.limit??null,current,
  remainingSeconds:current&&s.phase==="WAITING"&&Number.isSafeInteger(s.remainingMs)&&s.remainingMs>0?Math.ceil(s.remainingMs/1000):null};
}

export function supportsManual(settings,available=false){return settings?.mode==="manual"&&(!settings.rollover?.enabled||available&&settings.rollover.method==="confirm")}
export function supportsStart(settings,available=false,live=false,automatic=false){return supportsManual(settings,available)||live&&settings?.mode==="confirm"&&!settings.rollover?.enabled||automatic&&settings?.mode==="auto"&&!settings.rollover?.enabled}
export function canStart(row,available=false,live=false,automatic=false){return !!row?.chatKey&&(row.settings?.mode!=="auto"||row.active)&&supportsStart(row.settings,available,live,automatic)&&["IDLE","STOPPED","COMPLETE"].includes(sessionPhase(row))}
export function targetOf(row){return {tabId:row.tabId,chatKey:row.chatKey}}
export function configOf(p,language,variant){return {expectedText:p.text,revision:p.revision,confirmed:true,language,variant}}

// Library filters are presentation-only; the editor's identity is managed separately.
export function filterCommands(library,query,filter="all",language="tr"){
 const locale=language==="en"?"en":"tr",trimmed=query.trim();
 const q=trimmed.toLocaleLowerCase(locale),codeQuery=trimmed.toLowerCase();
 const items=library.items.filter(c=>(!q||typeof c.name==="string"&&c.name.toLocaleLowerCase(locale).includes(q)||[c.code,c.id].some(x=>typeof x==="string"&&x.toLowerCase().includes(codeQuery)))&&
  (filter==="all"||filter==="builtin"&&c.kind==="builtin"||filter==="custom"&&c.kind==="custom"||
   filter==="favorites"&&library.favorites.includes(c.id)||filter==="recent"&&library.recent.includes(c.id)));
 if(filter==="recent"){const order=new Map(library.recent.map((id,i)=>[id,i]));items.sort((a,b)=>order.get(a.id)-order.get(b.id))}
 return items;
}
