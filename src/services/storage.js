export function localStore(area){
  return {async read(){const r=await area.get("ol.bootstrap.v1");return r["ol.bootstrap.v1"]}};
}
