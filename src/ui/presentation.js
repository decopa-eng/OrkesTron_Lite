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

// A responsive view may be a native sidebar or a standalone tab. The current
// tab API describes this document, not whichever website tab is active.
export async function configureWindowTools(document,browser){
 const root=document.documentElement,tools=document.getElementById("window-tools"),panel=document.getElementById("open-panel"),page=document.getElementById("open-page");
 let context=root.dataset.surface==="popup"?"popup":"unknown";
 if(context!=="popup"&&typeof browser.tabs?.getCurrent==="function"){
  try{const tab=await browser.tabs.getCurrent();context=tab===undefined?"embedded":Number.isSafeInteger(tab?.id)&&tab.id>=0?"page":"unknown"}catch{/* Do not guess from width or the active website tab. */}
 }
 root.dataset.viewContext=context;
 panel.hidden=true;page.hidden=!(context==="popup"||context==="embedded")||typeof browser.tabs?.create!=="function";
 tools.hidden=panel.hidden&&page.hidden;
 let windowId=null;
 if((context==="popup"||context==="page")&&typeof browser.sidePanel?.open==="function"&&typeof browser.windows?.getCurrent==="function"){
  try{const w=await browser.windows.getCurrent();if(Number.isSafeInteger(w?.id)&&w.id>=0){windowId=w.id;panel.hidden=false}}catch{/* Leave only the verified alternative. */}
 }
 tools.hidden=panel.hidden&&page.hidden;
 return windowId;
}
