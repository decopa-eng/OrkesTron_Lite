// A local preference, not a provider authorization or a running lease.
export const FEATURE_KEY="ol.features.v1";
export const CONFIRMED_KEY="ol.features.confirmed.v1";
export function createFeatureGate({area,onDisable=()=>{},field="automatic"}){
 const key=field==="confirmed"?CONFIRMED_KEY:FEATURE_KEY;
 if(!["automatic","confirmed"].includes(field))throw Error("INVALID_CHOICE");
 const valid=r=>!!r&&typeof r==="object"&&!Array.isArray(r)&&(Object.getPrototypeOf(r)===Object.prototype||Object.getPrototypeOf(r)===null)&&Object.keys(r).length===2&&Object.hasOwn(r,"version")&&Object.hasOwn(r,field)&&r.version===1&&typeof r[field]==="boolean";
 let enabled=false,initialized=false,revision=0,tail=Promise.resolve();
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 const revoke=()=>{enabled=false;revision++;try{return Promise.resolve(onDisable())}catch(e){return Promise.reject(e)}};
 async function load(){
  if(initialized)return;
  const before=revision;
  try{const r=(await area.get(key))[key];if(revision===before)enabled=valid(r)&&r[field]===true}catch{enabled=false}
  initialized=true;
 }
 // Resolve a lost storage acknowledgement only through independent readback.
 async function persist(value){
  let failure;try{await area.set({[key]:{version:1,[field]:value}})}catch(e){failure=e}
  const check=(await area.get(key))[key];
  if(!valid(check)||check[field]!==value)throw failure??Error("WRITE_UNVERIFIED");
 }
 const status=()=>({[field]:enabled,rollover:"UNAVAILABLE"});
 return {
  enabled:()=>enabled,
  status:()=>serial(async()=>{await load();return status()}),
  set:(value,confirmed)=>{
   if(typeof value!=="boolean"||value&&confirmed!==true)return Promise.reject(Error("SESSION_CONFIRMATION_REQUIRED"));
   const epoch=++revision;
   let revoked=Promise.resolve();
   if(!value){enabled=false;try{revoked=Promise.resolve(onDisable())}catch(e){revoked=Promise.reject(e)}revoked.catch(()=>{})}
   return serial(async()=>{
    initialized=true;
    try{
     // Revocation starts synchronously above. Persist the disabled preference
     // independently of cleanup: a rejected or interrupted cleanup must not
     // leave the previous enabled preference for the next worker to load.
     await persist(value);
     await revoked;
     if(revision===epoch)enabled=value;
     return status();
    }catch(e){
     if(value){
      // A write might have taken effect before readback failed. Revoke
      // immediately and independently attempt a verified disabled record.
      const cleanup=revoke();cleanup.catch(()=>{});
      try{await persist(false)}catch{/* storage unavailable; remain fenced in this worker */}
      try{await cleanup}catch{/* retain the original failure */}
     }
     else{enabled=false;revision++;} // cleanup already requested; never re-enable
     throw e;
    }
   });
  },
  changed:record=>{if(!valid(record)||!record[field]){initialized=true;void revoke().catch(()=>{})}}
 };
}
