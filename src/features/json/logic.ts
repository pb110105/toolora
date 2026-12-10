export type JsonResult={ok:true;value:string}|{ok:false;code:'EMPTY'|'LIMIT'|'INVALID'};
export const JSON_LIMIT=1_000_000;
/** Validate with the browser's JSON parser, then format the original tokens.
 * Preserves exact numeric lexemes, escape sequences, key order and duplicate keys.
 */
export function processJson(input:string,indent:0|2|4):JsonResult {
 if(!input.trim()) return {ok:false,code:'EMPTY'};
 if(input.length>JSON_LIMIT) return {ok:false,code:'LIMIT'};
 try { JSON.parse(input); } catch { return {ok:false,code:'INVALID'}; }
 let depth=0, quoted=false, escaped=false, out='';
 const newline=()=>indent ? '\n'+' '.repeat(depth*indent) : '';
 const tokens=input.trim();
 for(let i=0;i<tokens.length;i++){
  const c=tokens[i];
  if(quoted){if(out.length>4_000_000)return {ok:false,code:'LIMIT'};out+=c;if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}
  if(c==='"'){quoted=true;out+=c;continue;}
  if(/\s/.test(c))continue;
  if(c==='{'||c==='['){
   let j=i+1;while(j<tokens.length&&/\s/.test(tokens[j]))j++;const next=tokens[j];
   out+=c;
   if(next!==(c==='{'?'}':']')) {depth++; if(depth>128||out.length>4_000_000)return {ok:false,code:'LIMIT'};out+=newline();}
  }else if(c==='}'||c===']'){
   let j=out.length-1;while(j>=0&&/\s/.test(out[j]))j--;const prev=out[j];
   if(prev!==(c==='}'?'{':'[')){depth--;out+=newline();}
   out+=c;
  }else if(c===','){out+=','+newline();}
  else if(c===':'){out+=indent?': ':':';}
  else out+=c;
  if(out.length>4_000_000)return {ok:false,code:'LIMIT'};
 }
 return {ok:true,value:out};
}
