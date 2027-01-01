export const MAX_PROMPT_LENGTH=4000;
export function validatePrompt(value){
 if(typeof value!=="string"||!value.trim())return {ok:false,error:"EMPTY_PROMPT"};
 if(value.length>MAX_PROMPT_LENGTH)return {ok:false,error:"PROMPT_TOO_LONG"};
 return {ok:true,value};
}
