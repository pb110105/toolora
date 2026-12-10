export function integer(s:string,min:number,max:number){if(!/^\d+$/.test(s.trim()))throw Error('range');const n=Number(s);if(!Number.isInteger(n)||n<min||n>max)throw Error('range');return n}
export function bounded(s:string,min:number,max:number){if(!s.trim())throw Error('range');const n=Number(s);if(!Number.isFinite(n)||n<min||n>max)throw Error('range');return n}
export function rgbFromColor(input:string):number[]{
 const s=input.trim();const hex=s.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
 if(hex){const h=hex[1].length===3?hex[1].split('').map(c=>c+c).join(''):hex[1];return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16))}
 const rgb=s.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
 if(rgb){const a=rgb.slice(1).map(Number);if(a.every(n=>n<=255))return a}
 const hsl=s.match(/^hsl\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)%\s*,\s*(\d+(?:\.\d+)?)%\s*\)$/i);
 if(hsl){const [h,ss,ll]=hsl.slice(1).map(Number);if(!Number.isFinite(h)||ss>100||ll>100)throw Error('invalid');const hue=((h%360)+360)%360,sat=ss/100,l=ll/100;const c=(1-Math.abs(2*l-1))*sat,x=c*(1-Math.abs(hue/60%2-1)),m=l-c/2;const a=hue<60?[c,x,0]:hue<120?[x,c,0]:hue<180?[0,c,x]:hue<240?[0,x,c]:hue<300?[x,0,c]:[c,0,x];return a.map(v=>Math.round((v+m)*255))}
 throw Error('invalid');
}
export function colorInfo(input:string){
 const a=rgbFromColor(input),[r,g,b]=a.map(n=>n/255);const hi=Math.max(r,g,b),lo=Math.min(r,g,b),d=hi-lo,l=(hi+lo)/2;
 let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=hi===r?((g-b)/d)%6:hi===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}
 const round=(x:number)=>Math.round(x*10)/10;
 return {hex:'#'+a.map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase(),rgb:'rgb('+a.join(', ')+')',hsl:'hsl('+round(h)+', '+round(s*100)+'%, '+round(l*100)+'%)'};
}
export function gradient(a:string,b:string,angle:string,radial:boolean){
 const c1=colorInfo(a).hex,c2=colorInfo(b).hex;return radial?'radial-gradient(circle, '+c1+', '+c2+')':'linear-gradient('+bounded(angle,0,360)+'deg, '+c1+', '+c2+')';
}
export function shadow(x:string,y:string,blur:string,spread:string,color:string,opacity:string,inset:boolean){
 const a=rgbFromColor(color);return (inset?'inset ':'')+[bounded(x,-100,100),bounded(y,-100,100),bounded(blur,0,100),bounded(spread,-100,100)].map(n=>n+'px').join(' ')+' rgba('+a.join(', ')+', '+bounded(opacity,0,100)/100+')';
}
export const PASSWORD_SETS={upper:'ABCDEFGHIJKLMNOPQRSTUVWXYZ',lower:'abcdefghijklmnopqrstuvwxyz',digits:'0123456789',symbols:'!@#$%^&*()-_=+[]{}:,.?'} as const;
export function generatePassword(length:number,sets:readonly string[],random:Crypto=globalThis.crypto){
 if(!Number.isInteger(length)||length<8||length>128||!sets.length||sets.length>length||sets.some(s=>!s.length)||!random?.getRandomValues)throw Error('invalid');
 const chars=[...new Set(sets.join(''))];if(chars.length>256)throw Error('invalid');
 const max=256-256%chars.length;const bytes=new Uint8Array(128);
 // Rejection sampling avoids modulo bias; reject candidates lacking a selected class.
 for(let tries=0;tries<1000;tries++){let password='';while(password.length<length){random.getRandomValues(bytes);for(const b of bytes){if(b<max&&password.length<length)password+=chars[b%chars.length]}}if(sets.every(s=>[...password].some(c=>s.includes(c))))return password}
 throw Error('random');
}
export function renamedFiles(names:string[],prefix:string,start:number){
 if(!/^[\p{L}\p{N}_ -]{1,60}$/u.test(prefix)||!Number.isInteger(start)||start<0||start>999999||names.length>30)throw Error('invalid');
 return names.map((name,i)=>{const ext=name.match(/\.[a-zA-Z0-9]{1,12}$/)?.[0]??'';return prefix+'_'+String(start+i).padStart(3,'0')+ext});
}
export function dimensions(w:number,h:number){
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>8192||h>8192||w*h>20_000_000)throw Error('range');return [w,h] as const;
}
export function cropBounds(w:number,h:number,x:number,y:number,cw:number,ch:number){
 dimensions(cw,ch);if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x+cw>w||y+ch>h)throw Error('range');return {x,y,w:cw,h:ch};
}
export async function sha256(bytes:ArrayBuffer){if(!globalThis.crypto?.subtle)throw Error('crypto');const hash=await crypto.subtle.digest('SHA-256',bytes);return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')}
