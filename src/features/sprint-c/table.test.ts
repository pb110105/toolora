import {test,expect} from 'vitest';
import {parseCsv,rectangular,csvToJson,jsonToTable,duplicateRows,inferColumn,encodeCsv,safeCell,parsePages} from './table';
import {checkXlsxZip,makeWorkbook,loadWorkbook,worksheetRows,pdfOperation} from './files';
import {PDFDocument,degrees} from 'pdf-lib';
test('CSV BOM, CRLF, quoted commas, line breaks and escaped quote',()=>{expect(parseCsv('\uFEFFname,city\r\n"A, B","ha\nnoi"\r\n"he said ""hi""",x\r\n')).toEqual([['name','city'],['A, B','ha\nnoi'],['he said "hi"','x']])});
test('CSV empty cell and custom delimiter',()=>{expect(parseCsv('a;b;\r1;;3',';')).toEqual([['a','b',''],['1','','3']]);expect(parseCsv('a\tb','\t')).toEqual([['a','b']]);expect(parseCsv('""')).toEqual([['']])});
test('CSV malformed and row limits',()=>{for(const s of ['"open','a"b,c','"a"b,c',''])expect(()=>parseCsv(s)).toThrow();expect(()=>rectangular(parseCsv('a,b\n1'))).toThrow();expect(()=>parseCsv('a'.repeat(1000001))).toThrow();expect(()=>parseCsv(Array(101).fill('x').join(','))).toThrow()});
test('CSV to JSON uses text, safe keys, unique headers',()=>{expect(JSON.parse(csvToJson(parseCsv('id,__proto__,city\n001,a,Hà Nội')))).toEqual([{id:'001',['__proto__']:'a',city:'Hà Nội'}]);expect(()=>csvToJson(parseCsv('a,a\n1,2'))).toThrow();expect(()=>csvToJson(parseCsv(',b\n1,2'))).toThrow()});
test('JSON to CSV flat primitive and missing keys',()=>{expect(jsonToTable('[{"a":"001","b":true},{"a":null,"c":3}]')).toEqual([['a','b','c'],['001','true',''],['','','3']]);expect(()=>jsonToTable('[{"x":{"y":1}}]')).toThrow();expect(()=>jsonToTable('[{"x":9007199254740999}]')).toThrow()});
test('CSV escaping and spreadsheet formula protection',()=>{expect(encodeCsv([['a,b','"q"','x\ny'],['=1+1',' @a','001']])).toBe('"a,b","""q""","x\ny"\r\n\'=1+1,\' @a,001');expect(safeCell('-123')).toBe("'-123");expect(encodeCsv([['=1']],',',false)).toBe('=1')});
test('duplicates selected keys without delimiter collision',()=>{const r=[['a','b'],['x,y','z'],['x','y,z'],['x,y','z'],['x,y','q']];expect(duplicateRows(r,[0,1])).toEqual([{row:4,first:2}]);expect(duplicateRows(r,[0])).toEqual([{row:4,first:2},{row:5,first:2}]);expect(()=>duplicateRows(r,[2])).toThrow()});
test('inference respects leading zero identifiers',()=>{expect(inferColumn(['0','1','2.5'])).toBe('number');expect(inferColumn(['001','002'])).toBe('text');expect(inferColumn(['true','FALSE'])).toBe('boolean');expect(inferColumn(['',' '])).toBe('empty')});
test('page ranges, ordered deduplication, invalid pages',()=>{expect(parsePages('3,1-2,3',4)).toEqual([2,0,1]);expect(parsePages('',3)).toEqual([0,1,2]);for(const v of ['0','4','2-1','a','1,'])expect(()=>parsePages(v,3)).toThrow()});
test('PDF merge, extraction and rotation preserve page order',async()=>{const a=await PDFDocument.create();a.addPage([100,200]);a.addPage([200,300]);const b=await PDFDocument.create();b.addPage([300,400]);const aFile=new File([new Uint8Array(await a.save())],'a.pdf'),bFile=new File([new Uint8Array(await b.save())],'b.pdf');const r=await pdfOperation('PDF-001',[bFile,aFile],'',90,'extract');const merged=await PDFDocument.load(await r.blob.arrayBuffer());expect(merged.getPages().map(p=>p.getWidth())).toEqual([300,100,200]);const split=await pdfOperation('PDF-002',[aFile],'2',90,'extract');expect((await PDFDocument.load(await split.blob.arrayBuffer())).getPage(0).getWidth()).toBe(200);const rotated=await pdfOperation('PDF-003',[aFile],'2',90,'extract');expect((await PDFDocument.load(await rotated.blob.arrayBuffer())).getPages().map(p=>p.getRotation().angle)).toEqual([0,90])});
test('XLSX roundtrip preserves text and formula-like values',async()=>{const rows=[['name','id'],['Lan','001'],['=1+1','02']];const blob=await makeWorkbook(rows);const bytes=new Uint8Array(await blob.arrayBuffer());checkXlsxZip(bytes);const wb=await loadWorkbook(new File([bytes],'test.xlsx'));expect(worksheetRows(wb,0)).toEqual(rows);expect(wb.worksheets[0].data[2][0]).toBe('=1+1');expect(()=>checkXlsxZip(new Uint8Array(100))).toThrow()});
test('XLSX preflight rejects forged expanded size and unsafe paths',async()=>{const {zipSync}=await import('fflate');const encoder=new TextEncoder();const valid=zipSync({'[Content_Types].xml':encoder.encode('a'.repeat(1024)),'xl/workbook.xml':encoder.encode('b'.repeat(1024))});checkXlsxZip(valid);const bad=new Uint8Array(valid);const d=new DataView(bad.buffer);const end=bad.length-22;const central=d.getUint32(end+16,true);d.setUint32(central+24,1,true);expect(()=>checkXlsxZip(bad)).toThrow();const traversal=zipSync({'[Content_Types].xml':encoder.encode('a'),'xl/workbook.xml':encoder.encode('b'),'../a':encoder.encode('c')});expect(()=>checkXlsxZip(traversal)).toThrow()});
test('XLSX preflight rejects oversized worksheet dimensions and DTD',async()=>{
 const {zipSync,strToU8}=await import('fflate');
 const make=(sheet:string)=>zipSync({'[Content_Types].xml':strToU8('<Types/>'),'xl/workbook.xml':strToU8('<workbook/>'),'xl/worksheets/sheet1.xml':strToU8(sheet)});
 expect(()=>checkXlsxZip(make('<worksheet><dimension ref="A1:XFD1048576"/></worksheet>'))).toThrow();
 expect(()=>checkXlsxZip(make('<worksheet><sheetData><row r="10001"/></sheetData></worksheet>'))).toThrow();
 expect(()=>checkXlsxZip(make('<!DOCTYPE worksheet><worksheet/>'))).toThrow();
});

test('independent fixture reads cached Excel result and preserves leading zeros',async()=>{
 const {readFile}=await import('node:fs/promises');
 const bytes=await readFile(new URL('../../../tests/fixtures/cached-formula.xlsx',import.meta.url));
 const wb=await loadWorkbook(new File([new Uint8Array(bytes)],'fixture.xlsx'));
 expect(wb.worksheets.map(w=>w.name)).toEqual(['Alpha','Beta']);
 expect(worksheetRows(wb,1)).toEqual([['id','score'],['001','2']]);
});
