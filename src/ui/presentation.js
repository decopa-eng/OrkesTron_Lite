export async function openNativePanel(browser,windowId){
 if(!browser.sidePanel?.open||!Number.isSafeInteger(windowId))throw Error("PANEL_UNAVAILABLE");
 // Called directly by a user click: no intervening await before the native API.
 try{return await browser.sidePanel.open({windowId})}catch{throw Error("PANEL_UNAVAILABLE")}
}
export async function openStandalone(browser){return browser.tabs.create({url:browser.runtime.getURL("src/ui/popup.html")})}
export function applyAppearance(document,prefs){
 const el=document.documentElement;
 el.lang=prefs.language;
 el.dataset.theme=prefs.theme;
 el.dataset.compact=String(prefs.compact);
 el.style.setProperty("--font-scale",String(prefs.fontScale));
}

// Action popups are intrinsically sized by Chromium, unlike constrained tabs
// and side panels. Identify the actual current view, not the URL or viewport.
export function applySurface(document,browser,view){
 let popup=false;
 try{popup=browser.extension?.getViews?.({type:"popup"})?.includes(view)===true}catch{/* unsupported API: retain responsive layout */}
 const el=document.documentElement;
 el.dataset.surface=popup?"popup":"responsive";
 return el.dataset.surface;
}
