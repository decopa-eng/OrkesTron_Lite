export function createState(raw) {
  if(raw===undefined)return {schemaVersion:1,phase:"FOUNDATION"};
  if(!raw||raw.schemaVersion!==1||raw.phase!=="FOUNDATION")throw Error("INVALID_STATE");
  return {schemaVersion:1,phase:"FOUNDATION"};
}
