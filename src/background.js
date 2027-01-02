import { createHandler } from "./services/messaging.js";
import { localStore } from "./services/storage.js";
import { createSettingsStore } from "./services/settings-store.js";
import { createCommandLibrary } from "./services/command-library.js";
import { createSessions } from "./services/sessions.js";
import { capabilities } from "./adapters/chatgpt/capabilities.js";
import { createTabAdapter } from "./adapters/chatgpt/tabs.js";
import {createLiveSend} from "./adapters/chatgpt/live-send.js";
import {createLiveProbe} from "./adapters/chatgpt/live-probe.js";
import { createChatTargets } from "./services/chat-targets.js";
import {createBrowserStatus} from "./services/browser-status.js";
import {createProtection} from "./services/protection.js";
import {createLocalScheduler} from "./services/local-scheduler.js";
import {createFeatureGate,FEATURE_KEY,CONFIRMED_KEY} from "./services/feature-gate.js";
import {createAutomaticContinuation} from "./services/automatic-continuation.js";
import {createDiagnostics} from "./services/diagnostics.js";

const settingsStore=createSettingsStore(chrome.storage.local);
const commandLibrary=createCommandLibrary(settingsStore);
let automatic;
const gate=createFeatureGate({area:chrome.storage.local,onDisable:()=>{
 // Synchronous cancellation precedes durable mode-wide reconciliation. The
 // checkpoint may exist before arm completes or after the memory lease is gone.
 automatic?.cancel();liveSend.invalidateMode("auto");return sessions.revokeLiveMode("auto");
}});
const confirmedGate=createFeatureGate({area:chrome.storage.local,field:"confirmed",onDisable:()=>{liveSend.invalidateMode("confirm");return sessions.revokeLiveMode("confirm")}});
const sessions=createSessions(settingsStore,{manualRollover:true,liveConfirmed:confirmedGate.enabled,liveAutomatic:gate.enabled});
const adapter=createTabAdapter({tabs:chrome.tabs,windows:chrome.windows,permissions:chrome.permissions});
const execute=config=>chrome.scripting.executeScript(config);
const liveProbe=createLiveProbe({adapter,permissions:chrome.permissions,execute});
const liveSend=createLiveSend({adapter,permissions:chrome.permissions,execute,sessions,extensionId:chrome.runtime.id,automaticEnabled:gate.enabled,confirmedEnabled:confirmedGate.enabled});
const protection=createProtection({tabs:chrome.tabs,permissions:chrome.permissions,getPower:()=>chrome.power,local:chrome.storage.local,session:chrome.storage.session,sessions});
automatic=createAutomaticContinuation({sessions,live:liveSend,enabled:gate.enabled,onChange:()=>{void scheduler.sync()}});
const chatTargets=createChatTargets({adapter,store:settingsStore,sessions,library:commandLibrary,protection,manualRollover:true,liveSend,confirmedEnabled:confirmedGate.enabled,automatic,automaticEnabled:gate.enabled,kick:()=>{void scheduler.sync()}});
const browserStatus=createBrowserStatus({action:chrome.action,notifications:chrome.notifications,area:chrome.storage.local,store:settingsStore,sessions,iconUrl:chrome.runtime.getURL("src/ui/icon48.png")});
const diagnostics=createDiagnostics({area:chrome.storage.local,version:chrome.runtime.getManifest().version});
const scheduler=createLocalScheduler({sessions,alarms:chrome.alarms,report:code=>diagnostics.record(code),recheck:()=>automatic.pump()});
const handle=createHandler({
  storage:localStore(chrome.storage.local),
  settingsStore,
  commandLibrary,
  sessions,
  chatTargets,
  liveProbe,
  protection,
  diagnostics,
  featureGate:gate,confirmedGate,
  provider:()=>capabilities(confirmedGate.enabled(),gate.enabled()),
  extensionId:chrome.runtime.id,
  allowedUrls:[chrome.runtime.getURL("src/ui/popup.html")]
});
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  if(message?.type==="live.authorize"||message?.type==="live.commit"){liveSend.authorize(message,sender).then(sendResponse,()=>sendResponse({ok:false}));return true}
  handle(message,sender).then(result=>{sendResponse(result);if(result.ok&&message.type!=="ui.status"&&!/\.(list|read|preview|defaults|export|status)$/.test(message.type))void browserStatus.clearFault();else if(!result.ok){void browserStatus.report(result.error);void diagnostics.record(result.error)}},()=>{sendResponse({ok:false,error:"STATE_UNAVAILABLE"});void browserStatus.report("STATE_UNAVAILABLE");void diagnostics.record("STATE_UNAVAILABLE")});
  return true;
});

// Browser metadata events only; never trigger message delivery.
chrome.tabs.onUpdated.addListener((id,change)=>{if(["url","pendingUrl","status","frozen","discarded"].some(k=>Object.hasOwn(change,k))){liveProbe.invalidate(id);liveSend.invalidate(id);void automatic.revoke(id)}chatTargets.onTabChanged(id,change).catch(()=>{}).then(()=>{if(["url","pendingUrl","status","frozen","discarded","autoDiscardable"].some(k=>Object.hasOwn(change,k)))void protection.tabChanged(id)})});
chrome.tabs.onRemoved.addListener(id=>{{liveProbe.invalidate(id);liveSend.invalidate(id);void automatic.revoke(id)}chatTargets.onTabChanged(id).catch(()=>{}).then(()=>protection.tabRemoved(id))});
chrome.tabs.onReplaced.addListener((added,removed)=>{{liveProbe.invalidate(removed);liveSend.invalidate(removed);void automatic.revoke(removed)}chatTargets.onTabChanged(removed).catch(()=>{}).then(()=>protection.tabRemoved(removed))});
chrome.permissions.onRemoved.addListener(removed=>{if(removed.origins?.length||removed.permissions?.includes("scripting")){liveProbe.invalidate();liveSend.invalidate();void gate.set(false,false).catch(()=>{});void confirmedGate.set(false,false).catch(()=>{})}void protection.sync();chatTargets.onPermissionRemoved(removed).catch(()=>{}).then(()=>protection.sync())});
chrome.permissions.onAdded.addListener(()=>{void protection.sync()});

chrome.storage.onChanged.addListener((changes,area)=>{if(area==="local"&&changes[FEATURE_KEY])gate.changed(changes[FEATURE_KEY].newValue);if(area==="local"&&changes[CONFIRMED_KEY])confirmedGate.changed(changes[CONFIRMED_KEY].newValue);if(area==="local"&&changes["ol.settings"]){void browserStatus.sync();void protection.sync();void scheduler.sync();void diagnostics.transitions(changes["ol.settings"].oldValue,changes["ol.settings"].newValue)}if(area==="local"&&changes["ol.protection.v1"]){const code=changes["ol.protection.v1"].newValue?.warning;if(typeof code==="string")void diagnostics.record(code)}});
chrome.runtime.onStartup.addListener(()=>{void browserStatus.sync()});
chrome.runtime.onInstalled.addListener(()=>{void browserStatus.sync()});
void gate.status();
void confirmedGate.status();
void browserStatus.sync();
void protection.sync();
chrome.alarms?.onAlarm?.addListener(a=>{void scheduler.onAlarm(a.name)});
void scheduler.sync();
// Browser offline is a local connectivity hint, not a provider availability claim.
globalThis.addEventListener?.("offline",()=>{{liveProbe.invalidate();liveSend.invalidate()}void chatTargets.onConnectionLost().catch(()=>diagnostics.record("CONNECTION_LOST"))});

globalThis.addEventListener?.("online",()=>{chatTargets.onConnectionRestored()});
