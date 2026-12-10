export const TEXT_LIMIT=1_000_000;
export const ROW_LIMIT=10_000;
export const COL_LIMIT=100;
export const CELL_LIMIT=200_000;
export type Table=string[][];
export function checkTable(rows:Table){
 if(!rows.length||rows.length>ROW_LIMIT||rows.some(r=>r.length>COL_LIMIT)||rows.reduce((n,r)=>n+r.length,0)>CELL_LIMIT)throw Error('limit');
 return rows;
}
export function parseCsv(raw:string,delimiter=','):Table{
 if(![',',';','\t'].includes(delimiter))throw Error('invalid');
 if(raw.length>TEXT_LIMIT)throw Error('limit');
 const text=raw.replace(/^\uFEFF/,'');if(!text.length)throw Error('empty');
 let row:string[]=[],value='',quoted=false,closed=false,start=true;const rows:Table=[];
 function cell(){row.push(value);if(row.length>COL_LIMIT)throw Error('limit');value='';closed=false;start=true}
 function end(){cell();rows.push(row);if(rows.length>ROW_LIMIT)throw Error('limit');row=[]}
 for(let i=0;i<text.length;i++){const c=text[i];
  if(quoted){if(c==='"'){if(text[i+1]==='"'){value+='"';i++}else{quoted=false;closed=true}}else value+=c;continue}
  if(c===delimiter){cell();continue}
  if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;end();continue}
  if(closed)throw Error('invalid');
  if(c==='"'){if(!start)throw Error('invalid');quoted=true;start=false}else{value+=c;start=false}
 }
 if(quoted)throw Error('invalid');
 if(row.length||value.length||closed||!/[\r\n]$/.test(text))end();
 return checkTable(rows);
}
export function rectangular(rows:Table){checkTable(rows);const width=rows[0].length;if(!width||rows.some(r=>r.length!==width))throw Error('shape');return rows}
export function headers(rows:Table){rectangular(rows);const keys=rows[0];if(keys.some(x=>!x.trim())||new Set(keys).size!==keys.length)throw Error('headers');return keys}
export function csvToJson(rows:Table){const keys=headers(rows);return JSON.stringify(rows.slice(1).map(row=>Object.fromEntries(keys.map((key,i)=>[key,row[i]]))),null,2)}
/** Protect spreadsheet imports against formula execution by default. */
export function safeCell(s:string){return /^[\s\uFEFF]*[=+\-@]/u.test(s)||/^[\t\r\n]/.test(s)?"'"+s:s}
export function encodeCsv(rows:Table,delimiter=',',safe=true){
 checkTable(rows);if(![',',';','\t'].includes(delimiter))throw Error('invalid');
 return rows.map(r=>r.map(v=>{const s=safe?safeCell(v):v;return s.includes(delimiter)||/["\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s}).join(delimiter)).join('\r\n');
}
export function jsonToTable(input:string):Table{
 if(input.length>TEXT_LIMIT)throw Error('limit');let arr:unknown;try{arr=JSON.parse(input)}catch{throw Error('invalid')}
 if(!Array.isArray(arr)||!arr.length||arr.length>=ROW_LIMIT)throw Error('shape');
 const keys=new Set<string>();for(const row of arr){if(!row||typeof row!=='object'||Array.isArray(row))throw Error('shape');for(const [k,v] of Object.entries(row)){if(!k.trim()||(v!==null&&!['string','number','boolean'].includes(typeof v)))throw Error('shape');if(typeof v==='number'&&(!Number.isFinite(v)||(Number.isInteger(v)&&!Number.isSafeInteger(v))))throw Error('invalid');keys.add(k);if(keys.size>COL_LIMIT)throw Error('limit')}}
 if(!keys.size)throw Error('shape');const cols=[...keys];return checkTable([cols,...arr.map(row=>cols.map(k=>Object.hasOwn(row,k)&&row[k]!==null?String(row[k]):''))]);
}
export function inferColumn(values:string[]){const filled=values.filter(v=>v.trim());if(!filled.length)return 'empty';if(filled.every(v=>/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(v)&&Number.isFinite(Number(v))))return 'number';if(filled.every(v=>/^(?:true|false)$/i.test(v)))return 'boolean';return 'text'}
export function duplicateRows(rows:Table,columns:number[]){
 rectangular(rows);if(!columns.length||columns.some(c=>!Number.isInteger(c)||c<0||c>=rows[0].length))throw Error('invalid');
 const seen=new Map<string,number>();const duplicates:{row:number;first:number}[]=[];
 rows.slice(1).forEach((r,i)=>{const key=JSON.stringify(columns.map(c=>r[c]));const original=seen.get(key);if(original!==undefined)duplicates.push({row:i+2,first:original});else seen.set(key,i+2)});return duplicates;
}
export function parsePages(input:string,total:number){
 if(!Number.isInteger(total)||total<1||total>500)throw Error('limit');
 if(!input.trim())return Array.from({length:total},(_,i)=>i);
 const pages=new Set<number>();for(const item of input.split(',')){const match=item.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!match)throw Error('pages');const a=Number(match[1]),b=Number(match[2]??match[1]);if(a<1||b<a||b>total)throw Error('pages');for(let i=a;i<=b;i++)pages.add(i-1)}return [...pages];
}
