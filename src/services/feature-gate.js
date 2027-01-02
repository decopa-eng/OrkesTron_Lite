// A local preference, not a provider authorization or a running lease.
export const FEATURE_KEY="ol.features.v1";
const valid=r=>!!r&&Object.keys(r).length===2&&r.version===1&&typeof r.automatic==="boolean";
export function createFeatureGate({area,onDisable=()=>{}}){
 let enabled=false,initialized=false,revision=0,tail=Promise.resolve();
 const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
 const revoke=()=>{enabled=false;revision++;try{return Promise.resolve(onDisable())}catch(e){return Promise.reject(e)}};
 async function load(){
  if(initialized)return;
  const before=revision;
  try{const r=(await area.get(FEATURE_KEY))[FEATURE_KEY];if(revision===before)enabled=valid(r)&&r.automatic===true}catch{enabled=false}
  initialized=true;
 }
 const status=()=>({automatic:enabled,rollover:"UNAVAILABLE"});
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
     await revoked;
     await area.set({[FEATURE_KEY]:{version:1,automatic:value}});
     const check=(await area.get(FEATURE_KEY))[FEATURE_KEY];
     if(!valid(check)||check.automatic!==value)throw Error("WRITE_UNVERIFIED");
     if(revision===epoch)enabled=value;
     return status();
    }catch(e){await revoke();throw e}
   });
  },
  changed:record=>{if(!valid(record)||!record.automatic){initialized=true;void revoke().catch(()=>{})}}
 };
}
