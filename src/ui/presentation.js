export async function openNativePanel(browser,windowId){
 if(!browser.sidePanel?.open||!Number.isSafeInteger(windowId))throw Error("PANEL_UNAVAILABLE");
 // Called directly by a user click: no intervening await before the native API.
 return browser.sidePanel.open({windowId});
}
export async function openStandalone(browser){return browser.tabs.create({url:browser.runtime.getURL("src/ui/popup.html")})}
export function applyAppearance(document,prefs){
 const el=document.documentElement;
 el.lang=prefs.language;
 el.dataset.theme=prefs.theme;
 el.dataset.compact=String(prefs.compact);
 el.style.setProperty("--font-scale",String(prefs.fontScale));
}
