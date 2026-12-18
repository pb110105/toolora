'use client';
import {useEffect,useState,useRef} from 'react';
import {Locale,Tool,href,tools,findCategory,categoryName} from '@/catalog/registry';
import {Icon} from '@/components/Icon';
import {ToolCard} from '@/components/Directory';
import {useWorkspace} from '@/components/AppShell';
import {colorInfo,gradient,shadow,generatePassword,PASSWORD_SETS,renamedFiles,integer,sha256} from './logic';
import {loadBitmap,processImage,MAX_IMAGE} from './media';
import {BatchResize} from './BatchResize';
const formats=[['image/png','PNG'],['image/jpeg','JPEG'],['image/webp','WebP']];
const limit=30*1024*1024;
const initial:Record<string,string>={input:'#3654A4',color:'#3654A4',color2:'#A6C9FF',angle:'45',kind:'linear',x:'0',y:'12',blur:'24',spread:'0',opacity:'25',inset:'false',length:'20',prefix:'toolora',start:'1',sizeMode:'pixels',percent:'50',width:'1',height:'1',format:'image/jpeg',quality:'75',flipX:'false',flipY:'false'};
function useObjectUrl(blob:Blob|null){const [url,setUrl]=useState('');useEffect(()=>{if(!blob){setUrl('');return}const u=URL.createObjectURL(blob);setUrl(u);return()=>URL.revokeObjectURL(u)},[blob]);return url}
export function StudioEditor({tool,locale}:{tool:Tool;locale:Locale}){
 const vi=locale==='vi',id=tool.id,media=tool.mode==='media',cat=findCategory(tool.category)!;
 const tr=(en:string,v:string)=>vi?v:en;
 const [v,setV]=useState<Record<string,string>>({...initial,...(id==='IMG-005'?{angle:'90'}:{}),...(id==='BUS-001'?{input:'https://example.com'}:{})}),[files,setFiles]=useState<File[]>([]),[info,setInfo]=useState<{width:number;height:number;mime:string}|null>(null),[output,setOutput]=useState(''),[result,setResult]=useState<Blob|null>(null),[name,setName]=useState(''),[message,setMessage]=useState(''),[error,setError]=useState(false),[busy,setBusy]=useState(false),[sets,setSets]=useState<Record<keyof typeof PASSWORD_SETS,boolean>>({upper:true,lower:true,digits:true,symbols:true});
 const inputRef=useRef<HTMLInputElement>(null),fileUrl=useObjectUrl(media&&info?files[0]??null:null),resultUrl=useObjectUrl(result);
 const {favorites,toggleFavorite,record}=useWorkspace(),fav=favorites.includes(id);
 function clearOutput(){setOutput('');setResult(null);setMessage('');setError(false)}
 function change(k:string,value:string){setV(old=>({...old,[k]:value}));clearOutput()}
 function failure(e:unknown){setError(true);setMessage(e instanceof Error&&e.message==='range'?tr('Value or file size exceeds supported limits.','Giá trị hoặc dung lượng vượt giới hạn.'):e instanceof Error&&e.message==='crypto'?tr('Secure browser context required (HTTPS or localhost).','Cần trình duyệt bảo mật (HTTPS hoặc localhost).'):tr('Invalid input or unsupported file/format. Check the settings.','Dữ liệu hoặc định dạng không hợp lệ. Hãy kiểm tra thiết lập.'))}
 async function choose(list:FileList|null){clearOutput();setInfo(null);setFiles([]);if(!list?.length)return;const arr=Array.from(list);setBusy(true);try{
  if(media){const {bitmap,mime}=await loadBitmap(arr[0]);const width=bitmap.width,height=bitmap.height;bitmap.close();setInfo({width,height,mime});setV(old=>({...old,width:String(width),height:String(height),x:'0',y:'0'}));setFiles([arr[0]])}
  else{if(arr.length>30||arr.reduce((n,f)=>n+f.size,0)>limit)throw Error('range');setFiles(arr)}
 }catch(e){failure(e);if(inputRef.current)inputRef.current.value=''}finally{setBusy(false)}}
 let preview='';try{if(id==='DSN-001')preview=colorInfo(v.input).hex;if(id==='DSN-002')preview=gradient(v.color,v.color2,v.angle,v.kind==='radial');if(id==='DSN-003')preview=shadow(v.x,v.y,v.blur,v.spread,v.color,v.opacity,v.inset==='true')}catch{}
 const fileTool=media||id.startsWith('FIL-');
 async function run(){clearOutput();setBusy(true);try{
  if(media){if(!files[0])throw Error('invalid');const r=await processImage(id,files[0],v);setResult(r.blob);setName('toolora-'+id.toLowerCase()+'.'+r.extension);const delta=(1-r.blob.size/files[0].size)*100;setOutput(r.width+' × '+r.height+' px\n'+r.blob.size.toLocaleString(locale)+' bytes'+(id==='IMG-002'?'\n'+tr('Size reduction','Giảm dung lượng')+': '+delta.toFixed(1)+'%':''))}
  else if(id==='DSN-001'){const c=colorInfo(v.input);setOutput([c.hex,c.rgb,c.hsl].join('\n'))}
  else if(id==='DSN-002'||id==='DSN-003'){if(!preview)throw Error('invalid');setOutput((id==='DSN-002'?'background: ':'box-shadow: ')+preview+';')}
  else if(id==='SEC-001'){setOutput(generatePassword(integer(v.length,8,128),Object.entries(sets).filter(([,selected])=>selected).map(([k])=>PASSWORD_SETS[k as keyof typeof PASSWORD_SETS])))}
  else if(id==='FIL-002'){if(!files[0])throw Error('invalid');setOutput(await sha256(await files[0].arrayBuffer()))}
  else if(id==='FIL-001'){if(!files.length)throw Error('invalid');const names=renamedFiles(files.map(f=>f.name),v.prefix,integer(v.start,0,999999));const {zipSync}=await import('fflate');const data:Record<string,Uint8Array>=Object.create(null);for(let i=0;i<files.length;i++)data[names[i]]=new Uint8Array(await files[i].arrayBuffer());const zip=zipSync(data,{level:0});setResult(new Blob([new Uint8Array(zip)],{type:'application/zip'}));setName('toolora-renamed.zip');setOutput(files.map((f,i)=>f.name+' → '+names[i]).join('\n'))}
  else if(id==='BUS-001'){if(!v.input.trim()||new TextEncoder().encode(v.input).length>1000)throw Error('range');const qr=await import('qrcode');const canvas=document.createElement('canvas');await qr.toCanvas(canvas,v.input,{errorCorrectionLevel:'M',width:512,margin:4,color:{dark:'#000000',light:'#ffffff'}});const blob=await new Promise<Blob>((res,rej)=>canvas.toBlob(b=>b?res(b):rej(Error('format')),'image/png'));setResult(blob);setName('toolora-qr.png');setOutput('512 × 512 px · PNG')}
  record(id);setMessage(tr('Processed successfully.','Xử lý thành công.'))
 }catch(e){failure(e)}finally{setBusy(false)}}
 function reset(){setV({...initial,...(id==='IMG-005'?{angle:'90'}:{}),...(id==='BUS-001'?{input:'https://example.com'}:{})});setFiles([]);setInfo(null);setSets({upper:true,lower:true,digits:true,symbols:true});if(inputRef.current)inputRef.current.value='';clearOutput()}
 async function copy(){try{await navigator.clipboard.writeText(output);setMessage(tr('Copied.','Đã sao chép.'));setError(false)}catch{setMessage(tr('Select and copy the result manually.','Hãy chọn và sao chép kết quả.'));setError(true)}}
 function field(k:string,label:string,type='text'){return <div className="utility-field"><label htmlFor={'studio-'+k}>{label}</label><input id={'studio-'+k} type={type} value={v[k]} onChange={e=>change(k,e.target.value)} disabled={busy}/></div>}
 function select(k:string,label:string,opts:string[][]){return <div className="utility-field"><label htmlFor={'studio-'+k}>{label}</label><select id={'studio-'+k} value={v[k]} onChange={e=>change(k,e.target.value)} disabled={busy}>{opts.map(([a,b])=><option key={a} value={a}>{b}</option>)}</select></div>}
 function check(k:string,label:string){return <label className="studio-check"><input type="checkbox" checked={v[k]==='true'} onChange={e=>change(k,String(e.target.checked))} disabled={busy}/>{label}</label>}
 return <><nav className="breadcrumb"><a href={href(locale,'tools')}>{tr('All tools','Tất cả công cụ')}</a> / <a href={href(locale,'categories/'+cat[0])}>{categoryName(cat,locale)}</a> / {tool[locale].name}</nav>
 <div className="page-title tool-title"><span className="tool-icon"><Icon name={cat[3]} size={32}/></span><div><h1>{tool[locale].name}</h1><p>{tool[locale].desc}</p></div><button aria-label={tr('Favorite','Yêu thích')} aria-pressed={fav} className={'icon-btn '+(fav?'selected':'')} onClick={()=>toggleFavorite(id)}><Icon name="star" filled={fav}/></button></div>
 <section className="panel editor-panel"><form onSubmit={e=>{e.preventDefault();void run()}}>
 <div className="editor-grid"><div className="utility-fields"><div className="section-heading"><strong>{tr('Settings','Thiết lập')}</strong></div>
 {fileTool&&<div className="utility-field"><label htmlFor="studio-file">{tr('Choose file','Chọn tệp')}</label><input ref={inputRef} id="studio-file" type="file" accept={media?'image/png,image/jpeg,image/webp':undefined} multiple={id==='FIL-001'} disabled={busy} onChange={e=>void choose(e.target.files)}/><p className="muted">{media?tr('PNG/JPEG/WebP · max 15 MiB / 20 MP','PNG/JPEG/WebP · tối đa 15 MiB / 20 MP'):tr('Max 30 MiB total, up to 30 files','Tổng tối đa 30 MiB, tối đa 30 tệp')}</p>{files.length>0&&<small>{files.length} {tr('file(s) selected','tệp đã chọn')}</small>}</div>}
 {media&&info&&<div className="studio-image"><img src={fileUrl||undefined} alt={tr('Original image','Ảnh gốc')}/><small>{info.width} × {info.height} px · {files[0].size.toLocaleString(locale)} bytes</small></div>}
 {id==='IMG-001'&&<>{select('sizeMode',tr('Resize mode','Chế độ'),[['pixels',tr('Pixels','Pixel')],['percent',tr('Percentage','Tỷ lệ %')]])}{v.sizeMode==='percent'?field('percent','%'):<div className="studio-two">{field('width',tr('Width (px)','Rộng (px)'))}{field('height',tr('Height (px)','Cao (px)'))}</div>}</>}
 {id==='IMG-004'&&<><div className="studio-two">{field('x','X (px)')}{field('y','Y (px)')}{field('width',tr('Width (px)','Rộng (px)'))}{field('height',tr('Height (px)','Cao (px)'))}</div><p className="muted">{tr('Crop coordinates start at top-left.','Tọa độ tính từ góc trên trái.')}</p></>}
 {id==='IMG-005'&&<>{select('angle',tr('Rotation','Góc xoay'),[['0','0°'],['90','90°'],['180','180°'],['270','270°']])}{check('flipX',tr('Flip horizontal','Lật ngang'))}{check('flipY',tr('Flip vertical','Lật dọc'))}</>}
 {(id==='IMG-002'||id==='IMG-003')&&select('format',tr('Output format','Định dạng đầu ra'),id==='IMG-002'?formats.slice(1):formats)}
 {id==='IMG-002'&&field('quality',tr('Quality (1–100)','Chất lượng (1–100)'))}
 {id==='DSN-001'&&field('input','HEX / RGB / HSL')}
 {id==='DSN-002'&&<>{select('kind',tr('Type','Loại'),[['linear','Linear'],['radial','Radial']])}{field('color',tr('Start color','Màu đầu'),'color')}{field('color2',tr('End color','Màu cuối'),'color')}{v.kind==='linear'&&field('angle',tr('Angle (0–360°)','Góc (0–360°)'))}</>}
 {id==='DSN-003'&&<><div className="studio-two">{field('x','X (px)')}{field('y','Y (px)')}{field('blur',tr('Blur (px)','Độ mờ (px)'))}{field('spread',tr('Spread (px)','Độ lan (px)'))}</div>{field('color',tr('Color','Màu'),'color')}{field('opacity',tr('Opacity (%)','Độ trong suốt (%)'))}{check('inset',tr('Inset','Bóng trong'))}</>}
 {id==='SEC-001'&&<>{field('length',tr('Length (8–128)','Độ dài (8–128)'))}{(Object.keys(sets) as (keyof typeof sets)[]).map((k,i)=><label className="studio-check" key={k}><input type="checkbox" checked={sets[k]} disabled={busy} onChange={e=>{setSets({...sets,[k]:e.target.checked});clearOutput()}}/>{[tr('Uppercase','Chữ hoa'),tr('Lowercase','Chữ thường'),tr('Digits','Chữ số'),tr('Symbols','Ký hiệu')][i]}</label>)}</>}
 {id==='FIL-001'&&<>{field('prefix',tr('Filename prefix','Tiền tố tên tệp'))}{field('start',tr('Start number','Số bắt đầu'))}</>}
 {id==='BUS-001'&&<div className="utility-field"><label htmlFor="studio-input">{tr('Text or URL','Văn bản hoặc URL')}</label><textarea id="studio-input" value={v.input} maxLength={1000} disabled={busy} onChange={e=>change('input',e.target.value)}/><small>{tr('Max 1,000 UTF-8 bytes','Tối đa 1.000 byte UTF-8')}</small></div>}
 </div><div><div className="section-heading"><label htmlFor="studio-output">{tr('Result','Kết quả')}</label><button type="button" className="link-button" disabled={!output||busy} onClick={copy}>{tr('Copy','Sao chép')}</button></div>
 {preview&&<div className="studio-preview" style={id==='DSN-003'?{}:{background:preview}}>{id==='DSN-003'&&<div className="shadow-sample" style={{boxShadow:preview}}/>}</div>}
 {resultUrl&&(media||id==='BUS-001')&&<div className="studio-image"><img src={resultUrl} alt={tr('Generated result','Kết quả tạo ra')}/></div>}
 <textarea id="studio-output" value={output} readOnly spellCheck={false} className="studio-output" placeholder={tr('Your result appears here...','Kết quả sẽ xuất hiện ở đây...')}/>
 {resultUrl&&<a className="secondary studio-download" download={name} href={resultUrl}>{tr('Download','Tải xuống')}</a>}
 </div></div><div className="actions"><button className="primary" type="submit" disabled={busy||(fileTool&&!files.length)}>{busy?tr('Processing…','Đang xử lý…'):tr('Run','Thực hiện')}</button><button className="secondary" type="button" disabled={busy} onClick={reset}>{tr('Reset','Đặt lại')}</button></div><p role="status" className={error?'error':'status'}>{message}</p>
 </form></section><p className="muted">{tr('Processed locally; inputs are not uploaded or stored.','Xử lý trên thiết bị; không tải lên hoặc lưu dữ liệu đầu vào.')} {media&&tr('Static raster output; metadata/animation removed. JPEG uses a white background.','Ảnh tĩnh; bỏ metadata/hoạt ảnh. JPEG dùng nền trắng.')}{id==='FIL-001'&&tr('Original files are unchanged; copies are downloaded in a ZIP.','Tệp gốc không đổi; tải bản sao trong ZIP.')}{id==='IMG-002'&&tr('Compression can increase size for already-optimized images.','Nén có thể tăng dung lượng với ảnh đã tối ưu.')}</p>
 {id === 'IMG-001' && <BatchResize locale={locale}/>}
 <h2>{tr('Related tools','Công cụ liên quan')}</h2><div className="tool-grid">{tools.filter(t=>t.id!==id&&t.category===tool.category).map(t=><ToolCard key={t.id} tool={t} locale={locale}/>)}</div></>
}
