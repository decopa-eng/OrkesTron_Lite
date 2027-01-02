import {buildPrompt,builderDefaults,builderOptions,prepareBuiltPrompt} from "../prompts/builder.js";
import { createState } from "../core/state.js";
export function parseRequest(message,sender,extensionId,allowedUrls){
  if(!sender||sender.id!==extensionId||!allowedUrls.includes(sender.url)||(sender.origin!==undefined&&sender.origin!=="chrome-extension://"+extensionId)||(sender.frameId!==undefined&&sender.frameId!==0)||(sender.tab!==undefined&&sender.tab?.url!==sender.url))return {ok:false,error:"UNAUTHORIZED"};
  if(!message||typeof message!=="object"||Array.isArray(message)||message.version!==1||typeof message.type!=="string")return {ok:false,error:"INVALID_REQUEST"};
  const keys=Object.keys(message);
  const allowed={"ui.status":[],"ui.settings.read":[],"ui.settings.save":["preferences"],"ui.settings.appearance":["appearance"],"ui.backup.export":[],"ui.backup.preview":["text"],"ui.backup.apply":["token","confirmed"],"ui.commands.list":["language"],"ui.commands.preview":["id","language","variant"],"ui.commands.create":["name","text"],"ui.commands.edit":["id","name","text","revision"],"ui.commands.undo":["id"],"ui.commands.remove":["id","revision"],"ui.commands.favorite":["id","value"],"ui.commands.default":["id"],"ui.commands.prepare":["id","language","variant","text","revision"],"ui.builder.defaults":["language"],"ui.builder.preview":["config"],"ui.builder.prepare":["config","text","confirmed"],"ui.builder.save":["config","text","name","confirmed"],"ui.features.status":[],"ui.features.set":["enabled","confirmed"],"ui.features.confirmedSet":["enabled","confirmed"],"ui.diagnostics.status":[],"ui.diagnostics.set":["enabled"],"ui.diagnostics.clear":[],"ui.diagnostics.export":[],"ui.protection.status":[],"ui.protection.set":["enabled"],"ui.sessions.list":[],"ui.sessions.emergencyStop":[],"ui.targets.list":[],"ui.targets.liveProbe":["tabId","chatKey"],"ui.targets.liveSend":["tabId","chatKey","id","expectedText","confirmed"],"ui.targets.preview":["tabId","chatKey","language","variant"],"ui.targets.start":["tabId","chatKey","config"],"ui.targets.prepare":["tabId","chatKey","id","confirmed"],"ui.targets.change":["tabId","chatKey","id","action","confirmed"],"ui.targets.focus":["tabId","chatKey"],"ui.targets.save":["tabId","chatKey","settings","favorite"],"ui.targets.saveChecked":["tabId","chatKey","settings","favorite","revision"],"ui.targets.reset":["tabId","chatKey"],"ui.targets.setDefaults":["tabId","chatKey","expectedSettings"],"ui.targets.copySettings":["source","targets"],"ui.targets.copyChecked":["source","targets","expectedSettings"],"ui.targets.stopSelected":["keys"],"ui.targets.batchStart":["items"],"ui.targets.rolloverReserve":["tabId","chatKey","id","revision","confirmed","safeState","limitKind"],"ui.targets.rolloverCommit":["sourceKey","id","tabId","chatKey","operationId","revision","confirmed","newChat","contextReady","safeState"],"ui.targets.rolloverCancel":["sourceKey","id","operationId"]};
  const extra=Object.hasOwn(allowed,message.type)?allowed[message.type]:null;
  if(!extra||keys.length!==2+extra.length||!["version","type",...extra].every(k=>Object.hasOwn(message,k)))return {ok:false,error:"INVALID_REQUEST"};
  return {ok:true};
}
export function createHandler({storage,provider,extensionId,allowedUrls,settingsStore,commandLibrary,sessions,chatTargets,protection,diagnostics,liveProbe,featureGate,confirmedGate}){
  return async (message,sender)=>{
    const parsed=parseRequest(message,sender,extensionId,allowedUrls);
    if(!parsed.ok)return parsed;
    try{
      if(message.type==="ui.status")return {ok:true,data:{state:createState(await storage.read()),capabilities:provider()}};
      if(!settingsStore)return {ok:false,error:"SETTINGS_UNAVAILABLE"};
      if(message.type==="ui.features.status"||message.type==="ui.features.set"||message.type==="ui.features.confirmedSet"){
        if(message.type!=="ui.features.status"){
          const selected=message.type==="ui.features.set"?featureGate:confirmedGate;
          if(!selected)throw Error("MODE_BLOCKED");
          await selected.set(message.enabled,message.confirmed);
        }
        const a=await featureGate?.status(),c=await confirmedGate?.status();
        return {ok:true,data:{automatic:a?.automatic===true,confirmed:c?.confirmed===true,rollover:"UNAVAILABLE"}};
      }
      if(message.type.startsWith("ui.diagnostics.")){
        const status=message.type==="ui.diagnostics.status";
        if(message.type==="ui.diagnostics.set"&&typeof message.enabled!=="boolean")throw Error("INVALID_BOOLEAN");
        if(!diagnostics)return status?{ok:true,data:{enabled:false,count:0,unavailable:true}}:{ok:false,error:"DIAGNOSTICS_UNAVAILABLE"};
        const data=message.type==="ui.diagnostics.set"?await diagnostics.setEnabled(message.enabled):message.type==="ui.diagnostics.clear"?await diagnostics.clear():message.type==="ui.diagnostics.export"?await diagnostics.export():await diagnostics.status();
        if(!status&&data?.unavailable)return {ok:false,error:"DIAGNOSTICS_UNAVAILABLE"};
        return {ok:true,data};
      }
      if(message.type==="ui.protection.status"||message.type==="ui.protection.set"){
        const status=message.type==="ui.protection.status";
        if(!status&&typeof message.enabled!=="boolean")throw Error("INVALID_BOOLEAN");
        const data=!protection?{enabled:false,protectedTabs:0,powerStatus:"UNAVAILABLE",fault:null}:status?await protection.status():await protection.setEnabled(message.enabled);
        if(!status){
          const error=data.powerStatus==="RELEASE_UNVERIFIED"?"POWER_RELEASE_UNVERIFIED":data.operationError==="PROTECTION_STORAGE_ERROR"?"PROTECTION_STORAGE_ERROR":!protection||data.enabled!==message.enabled||message.enabled&&data.powerStatus==="UNAVAILABLE"?"PROTECTION_UNAVAILABLE":null;
          if(error)return {ok:false,error,data};
        }
        return {ok:true,data};
      }
      if(message.type.startsWith("ui.targets.")){
        if(!chatTargets)return {ok:false,error:"SETTINGS_UNAVAILABLE"};
        const {tabId,chatKey,language,variant,config,id,confirmed,action,settings,favorite,source,targets,keys}=message;
        let data;
        switch(message.type){
          case "ui.targets.liveSend": data=await chatTargets.liveSend(tabId,chatKey,id,message.expectedText,confirmed);break;
          case "ui.targets.liveProbe": if(!liveProbe)throw Error("LIVE_PROBE_UNAVAILABLE");data=await liveProbe(tabId,chatKey);break;
          case "ui.targets.list": data=await chatTargets.list();break;
          case "ui.targets.preview": data=await chatTargets.preview(tabId,chatKey,language,variant);break;
          case "ui.targets.start": data=await chatTargets.start(tabId,chatKey,config);break;
          case "ui.targets.prepare": data=await chatTargets.prepare(tabId,chatKey,id,confirmed);break;
          case "ui.targets.change": data=await chatTargets.change(tabId,chatKey,id,action,confirmed);break;
          case "ui.targets.focus": data=await chatTargets.focus(tabId,chatKey);break;
          case "ui.targets.save": data=await chatTargets.save(tabId,chatKey,settings,favorite);break;
          case "ui.targets.saveChecked": if(!Number.isSafeInteger(message.revision)||message.revision<0)throw Error("COMMAND_STALE");data=await chatTargets.save(tabId,chatKey,settings,favorite,message.revision);break;
          case "ui.targets.reset": data=await chatTargets.reset(tabId,chatKey);break;
          case "ui.targets.setDefaults": data=await chatTargets.setDefaults(tabId,chatKey,message.expectedSettings);break;
          case "ui.targets.copySettings": data=await chatTargets.copySettings(source,targets);break;
          case "ui.targets.copyChecked": if(!message.expectedSettings||typeof message.expectedSettings!=="object")throw Error("PREVIEW_MISMATCH");data=await chatTargets.copySettings(source,targets,message.expectedSettings);break;
          case "ui.targets.stopSelected": data=await chatTargets.stopSelected(keys);break;
          case "ui.targets.batchStart": data=await chatTargets.batchStart(message.items);break;
          case "ui.targets.rolloverReserve":
            if(!Number.isSafeInteger(message.revision)||message.revision<0||confirmed!==true||message.safeState!==true||!["none","length","quota","unknown"].includes(message.limitKind))throw Error("INVALID_REQUEST");
            data=await chatTargets.reserveRollover(tabId,chatKey,id,{revision:message.revision,confirmed,safeState:message.safeState,limitKind:message.limitKind});break;
          case "ui.targets.rolloverCancel":
            data=await chatTargets.cancelRollover(message.sourceKey,id,message.operationId);break;
          case "ui.targets.rolloverCommit":
            if(!Number.isSafeInteger(message.revision)||message.revision<0||![confirmed,message.newChat,message.contextReady,message.safeState].every(v=>v===true))throw Error("INVALID_REQUEST");
            data=await chatTargets.transferRollover(message.sourceKey,id,tabId,chatKey,{operationId:message.operationId,revision:message.revision,confirmed,newChat:message.newChat,contextReady:message.contextReady,safeState:message.safeState});break;
        }
        return {ok:true,data};
      }
      if(message.type==="ui.sessions.list"||message.type==="ui.sessions.emergencyStop"){
        if(!sessions)return {ok:false,error:"SETTINGS_UNAVAILABLE"};
        const data=message.type==="ui.sessions.list"?await sessions.list():await (chatTargets?chatTargets.emergencyStop():sessions.emergencyStop());
        return {ok:true,data};
      }
      if(message.type.startsWith("ui.builder.")){
        const {config,text,confirmed,language,name}=message;
        switch(message.type){
          case "ui.builder.defaults": return {ok:true,data:{config:builderDefaults(language),options:builderOptions(language)}};
          case "ui.builder.preview": return {ok:true,data:buildPrompt(config)};
          case "ui.builder.prepare": return {ok:true,data:prepareBuiltPrompt(config,text,confirmed)};
          case "ui.builder.save": {
            if(!commandLibrary)return {ok:false,error:"SETTINGS_UNAVAILABLE"};
            const result=prepareBuiltPrompt(config,text,confirmed);
            return {ok:true,data:{...await commandLibrary.create(name,result.text),text:result.text}};
          }
        }
      }
      if(message.type.startsWith("ui.commands.")){
        if(!commandLibrary)return {ok:false,error:"SETTINGS_UNAVAILABLE"};
        const {id,language,variant,name,text,revision,value}=message;
        let data;
        switch(message.type){
          case "ui.commands.list": data=await commandLibrary.list(language);break;
          case "ui.commands.preview": data=await commandLibrary.preview(id,language,variant);break;
          case "ui.commands.create": data=await commandLibrary.create(name,text);break;
          case "ui.commands.edit": data=await commandLibrary.edit(id,name,text,revision);break;
          case "ui.commands.undo": data=await commandLibrary.undo(id);break;
          case "ui.commands.remove": data=await commandLibrary.remove(id,revision);break;
          case "ui.commands.favorite": data=await commandLibrary.favorite(id,value);break;
          case "ui.commands.default": data=await commandLibrary.selectDefault(id);break;
          case "ui.commands.prepare": data=await commandLibrary.prepare(id,language,variant,text,revision);break;
        }
        return {ok:true,data};
      }
      switch(message.type){
        case "ui.settings.read": return {ok:true,data:(await settingsStore.read()).data.preferences};
        case "ui.settings.save": return {ok:true,data:(await settingsStore.savePreferences(message.preferences)).data.preferences};
        case "ui.settings.appearance": return {ok:true,data:(await settingsStore.saveAppearance(message.appearance)).data.preferences};
        case "ui.backup.export": return {ok:true,data:await settingsStore.exportBackup()};
        case "ui.backup.preview": return {ok:true,data:await settingsStore.prepareImport(message.text)};
        case "ui.backup.apply": return {ok:true,data:{revision:(await settingsStore.applyImport(message.token,message.confirmed)).revision}};
      }
    }catch(error){
      const safe=new Set(["INVALID_RECORD","INVALID_BOOLEAN","INVALID_CHOICE","INVALID_NUMBER","INVALID_TEXT","INVALID_COMMAND","INVALID_CHAT_ID","INVALID_COLLECTION","DUPLICATE_COMMAND","UNSUPPORTED_SCHEMA","BACKUP_TOO_LARGE","INVALID_BACKUP","UNSUPPORTED_BACKUP","SETTINGS_TOO_LARGE","IMPORT_CONFIRMATION_REQUIRED","IMPORT_STALE","WRITE_UNVERIFIED","WRITE_CONFLICT","MIGRATION_BACKUP_CONFLICT","EMPTY_PROMPT","PROMPT_TOO_LONG","COMMAND_LIMIT","COMMAND_STALE","BUILTIN_IMMUTABLE","MISSING_COMMAND","UNDO_UNAVAILABLE","PREVIEW_MISMATCH","INVALID_BUILDER","BUILDER_CONFIRMATION_REQUIRED","SESSION_NOT_FOUND","SESSION_STALE","SESSION_EXISTS","SESSION_REVIEW_REQUIRED","SESSION_IDENTITY_CONFLICT","SESSION_CONFIRMATION_REQUIRED","SESSION_HALTED","INVALID_SESSION","INVALID_TRANSITION","MODE_BLOCKED","CLOCK_CHANGED","EVIDENCE_STALE","INVALID_EVIDENCE","INVALID_TARGET","INVALID_TARGETS","DUPLICATE_TARGET","TAB_CLOSED","IDENTITY_CHANGED","PERMISSION_DENIED","CONNECTION_LOST","UNKNOWN_STATE","TAB_SUSPENDED","ROLLOVER_UNAVAILABLE","ROLLOVER_REQUIRED","INVALID_REQUEST","INVALID_ROLLOVER","ROLLOVER_STALE","ROLLOVER_SCOPE_MISMATCH","ROLLOVER_TARGET_CONFLICT","ROLLOVER_CAPACITY","LIVE_PROBE_UNAVAILABLE","UNCERTAIN_OUTCOME"]);
      return {ok:false,error:message.type==="ui.status"?"STATE_UNAVAILABLE":safe.has(error?.message)?error.message:"SETTINGS_UNAVAILABLE"};
    }
  };
}
