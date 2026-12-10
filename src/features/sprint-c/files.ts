import type {PDFDocument as PdfDoc} from 'pdf-lib';
import {Inflate} from 'fflate';
import {parsePages,checkTable,rectangular,encodeCsv,Table,ROW_LIMIT,COL_LIMIT,CELL_LIMIT} from './table';
export const PDF_LIMIT=20*1024*1024, XLSX_LIMIT=8*1024*1024, AUDIO_LIMIT=30*1024*1024;
export type FileResult={blob:Blob;name:string;summary:string};
export async function pdfOperation(id:string,files:File[],pages:string,angle:number,splitMode:string):Promise<FileResult>{
 if(!files.length||files.length>10||files.reduce((n,f)=>n+f.size,0)>PDF_LIMIT)throw Error('limit');
 const {PDFDocument,degrees}=await import('pdf-lib');
 const docs:PdfDoc[]=[];let count=0;
 for(const f of files){const bytes=new Uint8Array(await f.arrayBuffer());if(new TextDecoder().decode(bytes.subarray(0,5))!=='%PDF-')throw Error('invalid');
  const d=await PDFDocument.load(bytes,{updateMetadata:false});count+=d.getPageCount();if(count>500||!d.getPageCount())throw Error('limit');docs.push(d)}
 const save=async(d:PdfDoc)=>{const b=new Uint8Array(await d.save());if(b.length>40*1024*1024)throw Error('limit');return b};
 if(id==='PDF-001'){const out=await PDFDocument.create();for(const d of docs){const copied=await out.copyPages(d,d.getPageIndices());copied.forEach(p=>out.addPage(p))}return {blob:new Blob([await save(out)],{type:'application/pdf'}),name:'toolora-merged.pdf',summary:String(count)+' pages'}}
 const doc=docs[0],selected=parsePages(pages,doc.getPageCount());
 if(id==='PDF-003'){if(![90,180,270].includes(angle))throw Error('invalid');for(const i of selected){const p=doc.getPage(i);p.setRotation(degrees((p.getRotation().angle+angle)%360))}return {blob:new Blob([await save(doc)],{type:'application/pdf'}),name:'toolora-rotated.pdf',summary:String(selected.length)+' / '+doc.getPageCount()+' pages'}}
 if(splitMode==='separate'){if(selected.length>50)throw Error('limit');const {zipSync}=await import('fflate');const entries:Record<string,Uint8Array>=Object.create(null);let bytes=0;for(const i of selected){const out=await PDFDocument.create();const [p]=await out.copyPages(doc,[i]);out.addPage(p);const b=await save(out);bytes+=b.byteLength;if(bytes>40*1024*1024)throw Error('limit');entries['page-'+String(i+1).padStart(3,'0')+'.pdf']=b}return {blob:new Blob([new Uint8Array(zipSync(entries,{level:0}))],{type:'application/zip'}),name:'toolora-split.zip',summary:String(selected.length)+' PDF files'}}
 const out=await PDFDocument.create();const copied=await out.copyPages(doc,selected);copied.forEach(p=>out.addPage(p));return {blob:new Blob([await save(out)],{type:'application/pdf'}),name:'toolora-extracted.pdf',summary:String(selected.length)+' pages'};
}
/** Limit ordinary XLSX ZIPs before invoking the workbook parser. Reject ZIP64, encryption,
 * unsafe paths, macros, and oversized declared or actual expansions. This is not a sandbox. */
export function checkXlsxZip(bytes:Uint8Array){
 if(bytes.length<22||bytes.length>XLSX_LIMIT)throw Error('limit');const d=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let end=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--){if(d.getUint32(i,true)===0x06054b50&&i+22+d.getUint16(i+20,true)===bytes.length){end=i;break}}
 if(end<0||d.getUint16(end+4,true)!==0||d.getUint16(end+6,true)!==0)throw Error('invalid');
 const entries=d.getUint16(end+10,true),size=d.getUint32(end+12,true),offset=d.getUint32(end+16,true);
 if(entries<1||entries>250||d.getUint16(end+8,true)!==entries||offset+size!==end)throw Error('limit');
 let i=offset,total=0;const names=new Set<string>();const regions:[number,number][]=[];
 for(let n=0;n<entries;n++){
  if(i+46>end||d.getUint32(i,true)!==0x02014b50)throw Error('invalid');
  const flags=d.getUint16(i+8,true),method=d.getUint16(i+10,true),compressed=d.getUint32(i+20,true),expanded=d.getUint32(i+24,true),nl=d.getUint16(i+28,true),el=d.getUint16(i+30,true),cl=d.getUint16(i+32,true),local=d.getUint32(i+42,true);
  if(flags&1||![0,8].includes(method)||expanded>20*1024*1024||i+46+nl+el+cl>end||local+30>offset||d.getUint32(local,true)!==0x04034b50)throw Error('invalid');
  const dataStart=local+30+d.getUint16(local+26,true)+d.getUint16(local+28,true);
  if(dataStart+compressed>offset||d.getUint16(local+8,true)!==method||d.getUint16(local+6,true)!==flags||dataStart<local+30)throw Error('invalid');
  if(regions.some(([a,b])=>local<b&&dataStart+compressed>a))throw Error('invalid');regions.push([local,dataStart+compressed]);
  const name=new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(i+46,i+46+nl));if(name.includes('\\')||name.startsWith('/')||name.split('/').includes('..')||names.has(name)||/vbaProject|externalLinks/i.test(name))throw Error('invalid');
  const localName=new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(local+30,local+30+d.getUint16(local+26,true)));if(localName!==name)throw Error('invalid');
  names.add(name);total+=expanded;if(total>40*1024*1024)throw Error('limit');
  // Verify actual expansion incrementally, so incorrect central-directory lengths cannot
  // bypass the declared size cap. Reparse only after checking each entry.
  const isXml=/\.(xml|rels)$/i.test(name),isSheet=/^xl\/worksheets\/[^/]+\.xml$/i.test(name);
  const decoder=isXml?new TextDecoder('utf-8',{fatal:true}):null;let xml='',actual=0;
  const inspect=(chunk:Uint8Array)=>{actual+=chunk.length;if(actual>expanded)throw Error('limit');if(decoder)xml+=decoder.decode(chunk,{stream:true})};
  if(method===0){if(compressed!==expanded)throw Error('invalid');inspect(bytes.subarray(dataStart,dataStart+compressed))}
  else {const stream=new Inflate(inspect);if(!compressed)throw Error('invalid');for(let k=0;k<compressed;k+=4096){const next=Math.min(k+4096,compressed);stream.push(bytes.subarray(dataStart+k,dataStart+next),next===compressed)}}
  if(actual!==expanded)throw Error('invalid');
  if(decoder){xml+=decoder.decode();if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('invalid')}
  if(isSheet){
   let maxRow=0,maxCol=0;
   const checkRef=(ref:string)=>{for(const part of ref.split(':')){const m=/^([A-Z]{1,3})([1-9][0-9]*)$/i.exec(part);if(!m)throw Error('invalid');let col=0;for(const c of m[1].toUpperCase())col=col*26+c.charCodeAt(0)-64;maxRow=Math.max(maxRow,Number(m[2]));maxCol=Math.max(maxCol,col)}};
   for(const tag of xml.matchAll(/<(?:[\w.-]+:)?(row|c|dimension)\b[^>]*>/g)){
    const attr=tag[0].match(/\s(?:r|ref)\s*=\s*(['"])(.*?)\1/);
    if(attr){if(tag[1]==='row'){if(!/^[1-9][0-9]*$/.test(attr[2]))throw Error('invalid');maxRow=Math.max(maxRow,Number(attr[2]))}else checkRef(attr[2]);}
    if(maxRow>ROW_LIMIT||maxCol>COL_LIMIT||maxRow*maxCol>CELL_LIMIT)throw Error('limit');
   }
  }
  i+=46+nl+el+cl;
 }
 if(i!==end||!names.has('[Content_Types].xml')||!names.has('xl/workbook.xml'))throw Error('invalid');
}
export async function loadWorkbook(file:File){
 if(!file.name.toLowerCase().endsWith('.xlsx')||file.size>XLSX_LIMIT)throw Error('invalid');
 const bytes=await file.arrayBuffer();checkXlsxZip(new Uint8Array(bytes));
 const {default:read}=await import('read-excel-file/browser');
 const sheets=await read<string>(bytes,{trim:false,parseNumber:s=>s,worker:false});
 if(!sheets.length||sheets.length>50)throw Error('limit');
 return {worksheets:sheets.map(({sheet,data})=>({name:sheet,data}))};
}
export type Workbook=Awaited<ReturnType<typeof loadWorkbook>>;
export function worksheetRows(wb:Workbook,index:number):Table{
 const ws=wb.worksheets[index];if(!ws)throw Error('invalid');const data=ws.data;
 if(!data.length)throw Error('empty');const width=Math.max(...data.map(r=>r.length));
 if(data.length>ROW_LIMIT||width>COL_LIMIT||data.length*width>CELL_LIMIT)throw Error('limit');
 if(!width)throw Error('empty');let total=0;
 const rows=data.map(r=>Array.from({length:width},(_,j)=>{const v=r[j];const s=v instanceof Date?v.toISOString():v==null?'':String(v);total+=s.length;if(total>1_000_000)throw Error('limit');return s}));
 return checkTable(rows);
}
export async function makeWorkbook(rows:Table){
 rectangular(rows);const {zipSync,strToU8}=await import('fflate');
 const xml=(s:string)=>{if(s.length>32767||/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/.test(s)||/[\uD800-\uDFFF]/u.test(s))throw Error('invalid');return s.replace(/_x([0-9a-f]{4})_/gi,'_x005F_x$1_').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\r/g,'&#13;')};
 const col=(index:number)=>{let n=index+1,s='';while(n){n--;s=String.fromCharCode(65+n%26)+s;n=Math.floor(n/26)}return s};
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
 const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 const declaration='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const sheetRows=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((s,j)=>'<c r="'+col(j)+(i+1)+'" t="inlineStr"><is><t xml:space="preserve">'+xml(s)+'</t></is></c>').join('')+'</row>').join('');
 const entries:Record<string,string>={
  '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
  '_rels/.rels':'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
  'xl/workbook.xml':'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets></workbook>',
  'xl/_rels/workbook.xml.rels':'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
  'xl/worksheets/sheet1.xml':'<worksheet xmlns="'+ns+'"><dimension ref="A1:'+col(rows[0].length-1)+rows.length+'"/><sheetData>'+sheetRows+'</sheetData></worksheet>'
 };
 const zipped=zipSync(Object.fromEntries(Object.entries(entries).map(([k,v])=>[k,strToU8(declaration+v)])),{level:6});
 return new Blob([new Uint8Array(zipped)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
export function csvBlob(rows:Table,delimiter:string,safe:boolean){return new Blob(['\uFEFF',encodeCsv(rows,delimiter,safe)],{type:'text/csv;charset=utf-8'})}
export async function audioMetadata(file:File){
 if(!file.size||file.size>AUDIO_LIMIT)throw Error('limit');
 const url=URL.createObjectURL(file),audio=document.createElement('audio');audio.preload='metadata';
 try{const duration=await new Promise<number>((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('invalid')),8000);audio.onloadedmetadata=()=>{clearTimeout(timer);Number.isFinite(audio.duration)&&audio.duration>=0?resolve(audio.duration):reject(Error('invalid'))};audio.onerror=()=>{clearTimeout(timer);reject(Error('invalid'))};audio.src=url});
 return {duration,format:file.type||file.name.split('.').pop()||'unknown',size:file.size,name:file.name};
 }finally{audio.onloadedmetadata=null;audio.onerror=null;audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url)}
}
