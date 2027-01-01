const status=document.querySelector("#status");
try {
  const result=await chrome.runtime.sendMessage({version:1,type:"ui.status"});
  status.textContent=result?.ok&&result.data?.state?.phase==="FOUNDATION"?"Altyapı hazır.":"Durum doğrulanamadı.";
} catch {
  status.textContent="Durum okunamadı. Uzantıyı yeniden açın.";
}
