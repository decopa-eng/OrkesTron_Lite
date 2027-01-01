import { createHandler } from "./services/messaging.js";
import { localStore } from "./services/storage.js";
import { createSettingsStore } from "./services/settings-store.js";
import { createCommandLibrary } from "./services/command-library.js";
import { createSessions } from "./services/sessions.js";
import { capabilities } from "./adapters/chatgpt/capabilities.js";
import { createTabAdapter } from "./adapters/chatgpt/tabs.js";
import { createChatTargets } from "./services/chat-targets.js";

const settingsStore=createSettingsStore(chrome.storage.local);
const commandLibrary=createCommandLibrary(settingsStore);
const sessions=createSessions(settingsStore);
const adapter=createTabAdapter({tabs:chrome.tabs,windows:chrome.windows,permissions:chrome.permissions});
const chatTargets=createChatTargets({adapter,store:settingsStore,sessions,library:commandLibrary});
const handle=createHandler({
  storage:localStore(chrome.storage.local),
  settingsStore,
  commandLibrary,
  sessions,
  chatTargets,
  provider:capabilities,
  extensionId:chrome.runtime.id,
  allowedUrls:[chrome.runtime.getURL("src/ui/popup.html")]
});
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  handle(message,sender).then(sendResponse,()=>sendResponse({ok:false,error:"STATE_UNAVAILABLE"}));
  return true;
});

// Browser metadata events only; never trigger message delivery.
chrome.tabs.onUpdated.addListener((id,change)=>{chatTargets.onTabChanged(id,change).catch(()=>{})});
chrome.tabs.onRemoved.addListener(id=>{chatTargets.onTabChanged(id).catch(()=>{})});
chrome.permissions.onRemoved.addListener(()=>{chatTargets.onPermissionRemoved().catch(()=>{})});
