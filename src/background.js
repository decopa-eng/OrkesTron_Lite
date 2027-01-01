import { createHandler } from "./services/messaging.js";
import { localStore } from "./services/storage.js";
import { createSettingsStore } from "./services/settings-store.js";
import { createCommandLibrary } from "./services/command-library.js";
import { createSessions } from "./services/sessions.js";
import { capabilities } from "./adapters/chatgpt/capabilities.js";

const settingsStore=createSettingsStore(chrome.storage.local);
const handle=createHandler({
  storage:localStore(chrome.storage.local),
  settingsStore,
  commandLibrary:createCommandLibrary(settingsStore),
  sessions:createSessions(settingsStore),
  provider:capabilities,
  extensionId:chrome.runtime.id,
  allowedUrls:[chrome.runtime.getURL("src/ui/popup.html")]
});
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  handle(message,sender).then(sendResponse,()=>sendResponse({ok:false,error:"STATE_UNAVAILABLE"}));
  return true;
});
