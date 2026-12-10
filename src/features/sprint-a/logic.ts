import { processJson } from '../json/logic';
export type ErrorCode = 'EMPTY'|'LIMIT'|'INVALID'|'ZERO'|'INTEGER'|'RANGE'|'CRYPTO';
export type Result = {ok:true; value:string}|{ok:false;code:ErrorCode};
const ok=(value:string):Result=>value.length>4_000_000?{ok:false,code:"LIMIT"}:({ok:true,value});
const fail=(code:ErrorCode):Result=>({ok:false,code});
const num=(s:string)=>s.trim()&&/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s.trim())?Number(s):NaN;
const fmt=(n:number)=>String(Number(n.toPrecision(14)));
const finite=(n:number)=>Number.isFinite(n)?ok(fmt(n)):fail('RANGE');
export const unitFactors={length:{mm:.001,cm:.01,m:1,km:1000,in:.0254,ft:.3048},mass:{g:.001,kg:1,lb:.45359237,oz:.028349523125}} as const;
export type Values=Record<string,string>;
const lines=(s:string)=>s.split(/\r\n|\r|\n/);
function day(s:string):number{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s.startsWith('0000'))return NaN;
 const t=Date.parse(s+'T00:00:00Z');
 return Number.isFinite(t)&&new Date(t).toISOString().slice(0,10)===s?t/86400000:NaN;
}
function gcd(a:number,b:number):number{while(b){[a,b]=[b,a%b]}return a;}
export function execute(id:string,v:Values,locale:'en'|'vi'='en'):Result{
 const input=v.input??'', mode=v.mode??'', vi=locale==='vi';
 if(Object.values(v).some(s=>s.length>1_000_000))return fail('LIMIT');
 try{
  switch(id){
   case 'DEV-003':{const r=processJson(input,0);return r.ok?ok(vi?'JSON hợp lệ.':'Valid JSON.'):fail(r.code);}
   case 'DEV-004':{
    if(mode==='decode'){
     const clean=input.replace(/[\t\r\n ]/g,'');
     if(!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(clean))return fail('INVALID');
     const raw=atob(clean);if(btoa(raw)!==clean)return fail('INVALID');
     return ok(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0))));
    }
    const bytes=new TextEncoder().encode(input);if(new TextDecoder('utf-8',{ignoreBOM:true}).decode(bytes)!==input)return fail('INVALID');
    let bin='';for(let i=0;i<bytes.length;i++)bin+=String.fromCharCode(bytes[i]);return ok(btoa(bin));
   }
   case 'DEV-005':return ok(mode==='decode'?decodeURIComponent(input):encodeURIComponent(input));
   case 'DEV-006':{
    const n=num(v.count??'');if(!Number.isInteger(n)||n<1||n>100)return fail('RANGE');
    if(!globalThis.crypto?.getRandomValues)return fail('CRYPTO');
    const out=[];for(let i=0;i<n;i++){
     const b=crypto.getRandomValues(new Uint8Array(16));b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
     const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
     out.push(h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20));
    }return ok(out.join('\n'));
   }
   case 'TXT-001':{
    const chars=Array.from(input);return ok([[(vi?'Số từ (tách theo khoảng trắng)':'Words (whitespace-separated)'),input.trim()?input.trim().split(/\s+/u).length:0],[vi?'Ký tự Unicode':'Unicode code points',chars.length],[vi?'Ký tự không gồm khoảng trắng':'Characters without whitespace',chars.filter(c=>! /\s/u.test(c)).length],[vi?'Số dòng':'Lines',input?lines(input).length:0]].map(([k,n])=>k+': '+n).join('\n'));
   }
   case 'TXT-002':{
    if(mode==='lower')return ok(input.toLocaleLowerCase(locale));
    if(mode==='title')return ok(input.toLocaleLowerCase(locale).replace(/(^|[^\p{L}\p{M}\p{N}])(\p{L})/gu,(_,p,c)=>p+c.toLocaleUpperCase(locale)));
    if(mode==='sentence')return ok(input.toLocaleLowerCase(locale).replace(/(^\s*|[.!?]\s+)(\p{L})/gu,(_,p,c)=>p+c.toLocaleUpperCase(locale)));
    return ok(input.toLocaleUpperCase(locale));
   }
   case 'TXT-003':{const seen=new Set<string>();return ok(lines(input).filter(s=>{const k=mode==='ignore-case'?s.toLocaleLowerCase(locale):s;if(seen.has(k))return false;seen.add(k);return true;}).join('\n'));}
   case 'TXT-004':{
    const collator=new Intl.Collator(locale,{numeric:mode==='natural'});return ok(lines(input).sort((a,b)=>mode==='desc'?collator.compare(b,a):collator.compare(a,b)).join('\n'));
   }
   case 'CAL-001':{
    const a=num(v.a??''),b=num(v.b??'');if(!Number.isFinite(a)||!Number.isFinite(b))return fail('INVALID');
    if(mode==='of')return finite(a/100*b);
    if(mode==='change'){if(a===0)return fail('ZERO');return finite((b-a)/Math.abs(a)*100);}
    if(b===0)return fail('ZERO');return finite(a/b*100);
   }
   case 'CAL-002':{
    const a=num(v.a??''),b=num(v.b??'');if(!Number.isFinite(a)||!Number.isFinite(b)||a<=0||b<=0)return fail('INVALID');
    if(mode==='solve'){const c=num(v.c??'');return Number.isFinite(c)&&c>0?finite(b/a*c):fail('INVALID');}
    if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b))return fail('INTEGER');const g=gcd(a,b);return ok(a/g+' : '+b/g);
   }
   case 'CAL-003':{
    const a=day(v.start??''),b=day(v.end??'');if(!Number.isFinite(a)||!Number.isFinite(b))return fail('INVALID');
    const d=Math.abs(b-a)+(mode==='inclusive'?1:0);return ok(String(d));
   }
   case 'CON-001':case 'CON-002':{
    const factors:Record<string,number>=id==='CON-001'?unitFactors.length:unitFactors.mass;
    const a=num(v.a??''),from=v.from??'',to=v.to??'';
    if(!Number.isFinite(a)||a<0||!Object.hasOwn(factors,from)||!Object.hasOwn(factors,to))return fail('INVALID');
    return finite(a*(factors[from]/factors[to]));
   }
   default:return fail('INVALID');
  }
 }catch{return fail('INVALID');}
}
