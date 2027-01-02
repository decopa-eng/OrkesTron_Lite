import {SCHEMA_VERSION,MAX_BACKUP_BYTES,defaultData,envelope,migrate,validateData,settings,preferences,verifiedChat,recovery,exact,fail} from "../core/settings-schema.js";
import {encodeBackup,decodeBackup,describeBackup} from "./backup.js";
export const SETTINGS_KEY="ol.settings";
export const MIGRATION_KEY="ol.settings.migration-backup";
export const MIGRATION_V2_KEY="ol.settings.migration-backup.v2";
// Storage serializers need not preserve object property insertion order.
function equal(a,b) {
  if(a===b)return true;
  if(!a||!b||typeof a!=="object"||typeof b!=="object"||Array.isArray(a)!==Array.isArray(b))return false;
  if(Array.isArray(a)&&a.length!==b.length)return false;
  const keys=Object.keys(a);
  return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&equal(a[k],b[k]));
}
const size=v=>new TextEncoder().encode(JSON.stringify(v)).length;
export function createSettingsStore(area,{makeToken=()=>crypto.randomUUID()}={}) {
  let tail=Promise.resolve(),pending=null;
  // Single writer in background. Every operation rereads storage; no cached revision across worker restarts.
  const serial=fn=>{const result=tail.then(fn);tail=result.catch(()=>{});return result};
  const readKey=async key=>(await area.get(key))[key];
  const writeKey=async(key,v)=>area.set({[key]:v});
  async function writeChecked(key,v) {
    await writeKey(key,v);
    const read=await readKey(key);
    if(!equal(read,v))fail("WRITE_UNVERIFIED");
  }
  async function read() {
    const raw=await readKey(SETTINGS_KEY);
    if(raw===undefined)return {schemaVersion:SCHEMA_VERSION,revision:0,data:defaultData()};
    const next=migrate(raw);
    if(size(next)>MAX_BACKUP_BYTES)fail("SETTINGS_TOO_LARGE");
    if(raw.schemaVersion===SCHEMA_VERSION)return next;
    // Verify backup before attempting any migration. Never overwrite an unsupported future schema.
    const backupKey=raw.schemaVersion===2?MIGRATION_V2_KEY:MIGRATION_KEY;
    const previous=await readKey(backupKey);
    if(previous!==undefined&&!equal(previous,raw))fail("MIGRATION_BACKUP_CONFLICT");
    if(previous===undefined)await writeChecked(backupKey,raw);
    try {
      await writeChecked(SETTINGS_KEY,next);
      return next;
    } catch(error) {
      // If storage cannot be read, preserve the verified backup and report uncertainty.
      const actual=await readKey(SETTINGS_KEY);
      if(equal(actual,next))return envelope(actual);
      if(equal(actual,raw))throw error;
      let valid=false;
      try{migrate(actual);valid=true}catch{}
      if(valid||(actual&&typeof actual.schemaVersion==="number"&&actual.schemaVersion>SCHEMA_VERSION))fail("WRITE_CONFLICT");
      await writeChecked(SETTINGS_KEY,raw);
      throw error;
    }
  }
  async function mutate(change) {
    const current=await read();
    const next=envelope({schemaVersion:SCHEMA_VERSION,revision:current.revision+1,data:change(current.data,current.revision)});
    // Bound storage and export size, rejecting rather than truncating user data.
    if(size(next)>MAX_BACKUP_BYTES)fail("SETTINGS_TOO_LARGE");
    // Chrome's storage.local set is a single-key operation. Reconcile an ambiguous
    // failure by reading back; never overwrite a different valid record.
    try { await writeChecked(SETTINGS_KEY,next); }
    catch(error) {
      pending=null;
      const actual=await readKey(SETTINGS_KEY);
      if(equal(actual,next))return next;
      if(equal(actual,current)||(actual===undefined&&current.revision===0))throw error;
      let valid=false;
      try{migrate(actual);valid=true}catch{}
      if(valid)fail("WRITE_CONFLICT");
      // Unknown future schema is not corruption and must not be downgraded.
      if(actual&&typeof actual.schemaVersion==="number"&&actual.schemaVersion>SCHEMA_VERSION)fail("WRITE_CONFLICT");
      await writeChecked(SETTINGS_KEY,current);
      throw error;
    }
    pending=null;
    return next;
  }
  return {
    read:()=>serial(read),
    savePreferences:v=>serial(()=>mutate(d=>({...d,preferences:preferences(v)}))),
    saveAppearance:v=>serial(()=>mutate(d=>{const fields=["language","theme","fontScale","compact","visualNotifications"];if(!v||typeof v!=="object"||Array.isArray(v))fail("INVALID_RECORD");const keys=Object.keys(v);if(!keys.length||keys.some(k=>!fields.includes(k)))fail("INVALID_RECORD");exact(v,keys);return {...d,preferences:preferences({...d.preferences,...v})}})),
    saveChat:(identity,v,favorite,expectedRevision)=>serial(()=>mutate((d,revision)=>{
      if(expectedRevision!==undefined&&expectedRevision!==revision)fail("COMMAND_STALE");
      const k=verifiedChat(identity);return {...d,chats:{...d.chats,[k]:{settings:settings(v),favorite}}};
    })),
    copySettings:(source,targets,expectedSettings)=>serial(()=>mutate(d=>{
      const k=verifiedChat(source);
      if(!Array.isArray(targets)||!targets.length||targets.length>500)fail("INVALID_TARGETS");
      const keys=targets.map(verifiedChat);
      if(new Set(keys).size!==keys.length)fail("DUPLICATE_TARGET");
      const value=d.chats[k]?.settings??d.preferences.defaults, chats={...d.chats};
      if(expectedSettings!==undefined&&!equal(value,settings(expectedSettings)))fail("PREVIEW_MISMATCH");
      for(const target of keys)chats[target]={settings:settings(value),favorite:chats[target]?.favorite??false};
      return {...d,chats};
    })),
    setDefaultsFromChat:(identity,expected)=>serial(()=>mutate(d=>{
      const k=verifiedChat(identity),value=d.chats[k]?.settings??d.preferences.defaults;
      if(!equal(value,settings(expected)))fail("PREVIEW_MISMATCH");
      return {...d,preferences:{...d.preferences,defaults:settings(value)}};
    })),
    resetChat:identity=>serial(()=>mutate(d=>{
      const k=verifiedChat(identity);return {...d,chats:{...d.chats,[k]:{settings:settings(d.preferences.defaults),favorite:d.chats[k]?.favorite??false}}};
    })),
    // Trusted core only; never exposed as a provider or UI message. T06 owns actual evidence and count transitions.
    saveCheckpoint:(identity,count,snapshot)=>serial(()=>mutate(d=>{
      const k=verifiedChat(identity),s=settings(snapshot);
      if(d.checkpoints[k]?.session)fail("SESSION_EXISTS");
      if(!Number.isSafeInteger(count)||count<0||count>s.turnLimit)fail("INVALID_CHECKPOINT");
      return {...d,checkpoints:{...d.checkpoints,[k]:{chatKey:k,count,settings:s}}};
    })),
    recover:identity=>serial(async()=>recovery((await read()).data,identity)),
    // T04 owns command editing policy, this is its validated storage boundary.
    saveCommandData:({commands,favoriteCommands,recentCommands})=>serial(()=>mutate(d=>({...d,commands,favoriteCommands,recentCommands}))),
    // Trusted internal transaction; UI never supplies a callback. Same single-writer queue.
    updateCommandState:change=>serial(()=>mutate(change)),
    updateSessionState:change=>serial(()=>mutate(change)),
    exportBackup:()=>serial(async()=>encodeBackup((await read()).data)),
    prepareImport:text=>serial(async()=>{
      pending=null;
      const incoming=decodeBackup(text),current=await read(),token=makeToken();
      pending={token,current,incoming};
      return {token,revision:current.revision,summary:describeBackup(current.data,incoming)};
    }),
    applyImport:(token,confirmed)=>serial(async()=>{
      if(confirmed!==true||!pending||pending.token!==token)fail("IMPORT_CONFIRMATION_REQUIRED");
      const preview=pending;pending=null;
      // Check the exact preview base at the mutation read, not a preceding read.
      return mutate((d,revision)=>{
        if(revision!==preview.current.revision||!equal(d,preview.current.data))fail("IMPORT_STALE");
        return {...preview.incoming,checkpoints:d.checkpoints};
      });
    })
  };
}
