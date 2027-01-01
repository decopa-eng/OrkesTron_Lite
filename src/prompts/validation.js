export function validatePrompt(value){
  if(typeof value!=="string"||!value.trim())return {ok:false,error:"EMPTY_PROMPT"};
  return {ok:true,value};
}
