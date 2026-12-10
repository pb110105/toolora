'use client';
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Locale,Tool,href,tools,findCategory,categoryName} from '@/catalog/registry';
import {Icon} from '@/components/Icon';
import {ToolCard} from '@/components/Directory';
import {useWorkspace} from '@/components/AppShell';
import {CPS_DURATIONS,newCps,clickCps,updateCps,cpsResult,reactionDelay,reactionResult,stats} from './logic';
import {integer} from '../sprint-b/logic';
import {packSprites,SPRITE_LIMIT} from './sprites';
import {MAX_IMAGE} from '../sprint-b/media';
type Translator=(en:string,vi:string)=>string;
function useUrl(blob:Blob|null){const [url,setUrl]=useState('');useEffect(()=>{if(!blob){setUrl('');return}const u=URL.createObjectURL(blob);setUrl(u);return()=>URL.revokeObjectURL(u)},[blob]);return url}
export function GameEditor({tool,locale}:{tool:Tool;locale:Locale}){
 const t:Translator=(en,vi)=>locale==='vi'?vi:en;
 const cat=findCategory(tool.category)!;const {favorites,toggleFavorite,record}=useWorkspace(),fav=favorites.includes(tool.id);
 return <><nav className="breadcrumb"><a href={href(locale,'tools')}>{t('All tools','Tất cả công cụ')}</a> / <a href={href(locale,'categories/'+cat[0])}>{categoryName(cat,locale)}</a> / {tool[locale].name}</nav>
 <div className="page-title tool-title"><span className="tool-icon"><Icon name={cat[3]} size={32}/></span><div><h1>{tool[locale].name}</h1><p>{tool[locale].desc}</p></div><button aria-label={t('Favorite','Yêu thích')} aria-pressed={fav} className={'icon-btn '+(fav?'selected':'')} onClick={()=>toggleFavorite(tool.id)}><Icon name="star" filled={fav}/></button></div>
 {tool.id==='GAM-001'?<CpsTool t={t} onComplete={()=>record(tool.id)}/>:tool.id==='GAM-002'?<ReactionTool t={t} onComplete={()=>record(tool.id)}/>:<SpriteTool t={t} onComplete={()=>record(tool.id)}/>}
 <h2>{t('Related tools','Công cụ liên quan')}</h2><div className="tool-grid">{tools.filter(x=>x.id!==tool.id&&(x.category==='gaming'||x.category==='game-dev')).map(x=><ToolCard key={x.id} tool={x} locale={locale}/>)}</div></>
}
function CpsTool({t,onComplete}:{t:Translator;onComplete:()=>void}){
 const [duration,setDuration]=useState(5);
 const [state,setState]=useState(()=>newCps(5)),stateRef=useRef(state),[now,setNow]=useState(0),[note,setNote]=useState('');
 const callback=useRef(onComplete);useEffect(()=>{callback.current=onComplete},[onComplete]);
 function commit(next:typeof state){const previous=stateRef.current;stateRef.current=next;setState(next);if(previous.phase!=='done'&&next.phase==='done')callback.current()}
 function reset(seconds=duration){const next=newCps(seconds);stateRef.current=next;setState(next);setNow(0);setNote('')}
 useEffect(()=>{
  if(state.phase!=='running')return;
  const tick=()=>{const n=performance.now();setNow(n);const s=stateRef.current;const next=updateCps(s,n);if(next!==s)commit(next)};
  const interval=setInterval(tick,50);return()=>clearInterval(interval);
 },[state.phase]);
 useEffect(()=>{const onHidden=()=>{if(document.hidden&&stateRef.current.phase==='running'){const next=newCps(stateRef.current.duration/1000);stateRef.current=next;setState(next);setNow(0);setNote('hidden')}};document.addEventListener('visibilitychange',onHidden);return()=>document.removeEventListener('visibilitychange',onHidden)},[]);
 function press(){const n=performance.now();setNow(n);setNote('');commit(clickCps(stateRef.current,n))}
 const remaining=state.phase==='idle'?duration:state.phase==='done'?0:Math.max(0,(state.started+state.duration-now)/1000);
 const label=state.phase==='idle'?t('Click to start','Bấm để bắt đầu'):state.phase==='running'?t('Keep clicking!','Tiếp tục bấm!'):t('Test complete','Đã hoàn thành');
 return <section className="panel game-panel"><div className="game-settings"><label htmlFor="cps-duration">{t('Test duration','Thời gian kiểm tra')}</label><select id="cps-duration" value={duration} disabled={state.phase==='running'} onChange={e=>{const n=Number(e.target.value);setDuration(n);reset(n)}}>{CPS_DURATIONS.map(n=><option value={n} key={n}>{n} {t('seconds','giây')}</option>)}</select><button type="button" className="secondary" onClick={()=>reset()}>{t('Reset','Đặt lại')}</button></div>
 <div className="game-metrics"><div><small>{t('Time left','Còn lại')}</small><strong id="cps-time">{remaining.toFixed(1)} s</strong></div><div><small>{t('Clicks','Lượt bấm')}</small><strong id="cps-count">{state.count}</strong></div><div><small>{t('Clicks per second','Lượt bấm/giây')}</small><strong id="cps-result">{state.phase==='done'?cpsResult(state).toFixed(2):'—'}</strong></div></div>
 <div className="game-progress" role="progressbar" aria-label={t('Time elapsed','Thời gian đã qua')} aria-valuemin={0} aria-valuemax={duration} aria-valuenow={Math.min(duration,Math.max(0,duration-remaining))}><div style={{width:(100*(duration-remaining)/duration)+'%'}}/></div>
 <button className="game-target cps-target" data-phase={state.phase} onClick={press} onKeyDown={e=>{if(e.repeat)e.preventDefault()}} disabled={state.phase==='done'}><Icon name="game" size={44}/><strong>{label}</strong><span>{state.phase==='done'?t('Reset for another attempt','Đặt lại để thử tiếp'):t('Mouse, touch or keyboard','Chuột, cảm ứng hoặc bàn phím')}</span></button>
 <p role="status" className="status">{note==='hidden'?t('Test cancelled: tab became hidden.','Đã hủy bài kiểm tra vì tab bị ẩn.'):state.phase==='done'?t('Result: ','Kết quả: ')+cpsResult(state).toFixed(2)+' CPS':state.phase==='running'?t('Test running','Đang kiểm tra'):t('Ready','Sẵn sàng')}</p>
 <p className="muted">{t('First activation starts the timer and counts as one click. Only activations before the deadline are counted. This is a browser-based test, not a hardware benchmark.','Lượt bấm đầu tiên bắt đầu bộ đếm và được tính. Chỉ đếm lượt bấm trước khi hết giờ. Đây là phép đo trên trình duyệt, không phải kiểm định phần cứng.')}</p></section>
}
type ReactionPhase='idle'|'waiting'|'ready'|'early'|'done';
function ReactionTool({t,onComplete}:{t:Translator;onComplete:()=>void}){
 const [phase,setPhase]=useState<ReactionPhase>('idle'),phaseRef=useRef<ReactionPhase>('idle'),[samples,setSamples]=useState<number[]>([]),[last,setLast]=useState<number|null>(null),[hidden,setHidden]=useState(false);
 const timeout=useRef<ReturnType<typeof setTimeout>|null>(null),started=useRef<number|null>(null);
 function clearTimer(){if(timeout.current!==null){clearTimeout(timeout.current);timeout.current=null}}
 function transition(next:ReactionPhase){phaseRef.current=next;setPhase(next)}
 useLayoutEffect(()=>{if(phase==='ready'){started.current=performance.now()}},[phase]);
 useEffect(()=>{const onHidden=()=>{if(document.hidden&&(phaseRef.current==='waiting'||phaseRef.current==='ready')){clearTimer();started.current=null;phaseRef.current='idle';setPhase('idle');setHidden(true)}};document.addEventListener('visibilitychange',onHidden);return()=>{clearTimer();document.removeEventListener('visibilitychange',onHidden)}},[]);
 function press(){
  const p=phaseRef.current;setHidden(false);
  if(p==='waiting'||(p==='ready'&&started.current===null)){clearTimer();started.current=null;transition('early');return}
  if(p==='ready'){const time=reactionResult(started.current!,performance.now());started.current=null;setLast(time);setSamples(old=>[...old,time].slice(-20));transition('done');onComplete();return}
  setLast(null);started.current=null;transition('waiting');timeout.current=setTimeout(()=>{timeout.current=null;if(phaseRef.current==='waiting')transition('ready')},reactionDelay(Math.random()));
 }
 function reset(){clearTimer();started.current=null;setLast(null);setSamples([]);setHidden(false);transition('idle')}
 const result=stats(samples);
 const label=phase==='waiting'?t('Wait for the signal…','Chờ tín hiệu…'):phase==='ready'?t('Click now!','Bấm ngay!'):phase==='early'?t('Too soon! Try again','Bấm quá sớm! Thử lại'):phase==='done'?Math.round(last??0)+' ms':t('Start reaction test','Bắt đầu kiểm tra');
 return <section className="panel game-panel"><div className="game-settings"><span>{t('Random delay: 1.5–4.5 seconds','Độ trễ ngẫu nhiên: 1,5–4,5 giây')}</span><button type="button" className="secondary" onClick={reset}>{t('Reset session','Đặt lại phiên')}</button></div>
 <button type="button" className="game-target reaction-target" data-phase={phase} onClick={press} onKeyDown={e=>{if(e.repeat)e.preventDefault()}}><Icon name={phase==='ready'?'arrow':'clock'} size={43}/><strong>{label}</strong><span>{phase==='waiting'?t('Do not click yet','Đừng bấm vội'):phase==='ready'?t('React to the green signal','Phản ứng với tín hiệu xanh'):phase==='done'?t('Click to try again','Bấm để thử lại'):t('Click to begin','Bấm để bắt đầu')}</span></button>
 <p role="status" className="status">{hidden?t('Attempt cancelled: tab became hidden.','Đã hủy lượt thử vì tab bị ẩn.'):label}</p>
 <div className="game-metrics"><div><small>{t('Valid attempts','Lượt hợp lệ')}</small><strong id="reaction-count">{samples.length}</strong></div><div><small>{t('Best','Tốt nhất')}</small><strong id="reaction-best">{result?Math.round(result.best)+' ms':'—'}</strong></div><div><small>{t('Median','Trung vị')}</small><strong id="reaction-median">{result?Math.round(result.median)+' ms':'—'}</strong></div></div>
 {samples.length>0&&<div className="game-history"><strong>{t('Recent attempts (up to 20)','Các lượt gần đây (tối đa 20)')}</strong><div>{samples.map((s,i)=><span key={i}>{i+1}. {Math.round(s)} ms</span>)}</div></div>}
 <p className="muted">{t('Early clicks do not count. Results are approximate and include browser/device latency; they are not medical or hardware measurements. Session scores are not saved.','Lượt bấm sớm không được tính. Kết quả là ước lượng và bao gồm độ trễ trình duyệt/thiết bị, không phải phép đo y tế hay phần cứng. Điểm không được lưu.')}</p></section>
}
function SpriteTool({t,onComplete}:{t:Translator;onComplete:()=>void}){
 const [files,setFiles]=useState<File[]>([]),[columns,setColumns]=useState('4'),[padding,setPadding]=useState('2'),[png,setPng]=useState<Blob|null>(null),[json,setJson]=useState(''),[metaBlob,setMetaBlob]=useState<Blob|null>(null),[status,setStatus]=useState(''),[error,setError]=useState(false),[busy,setBusy]=useState(false);
 const input=useRef<HTMLInputElement>(null),pngUrl=useUrl(png),jsonUrl=useUrl(metaBlob);
 function clear(){setPng(null);setJson('');setMetaBlob(null);setStatus('');setError(false)}
 function choose(list:FileList|null){clear();setFiles([]);if(!list?.length)return;const a=Array.from(list);if(a.length>50||a.some(f=>!f.size||f.size>MAX_IMAGE)||a.reduce((n,f)=>n+f.size,0)>SPRITE_LIMIT){setError(true);setStatus(t('Too many or oversized files.','Quá nhiều tệp hoặc tệp quá lớn.'));if(input.current)input.current.value='';return}setFiles(a)}
 function move(i:number,dir:number){setFiles(old=>{const a=[...old],j=i+dir;if(j>=0&&j<a.length)[a[i],a[j]]=[a[j],a[i]];return a});clear()}
 async function run(){clear();setBusy(true);try{const r=await packSprites(files,integer(columns,1,20),integer(padding,0,32));const value=JSON.stringify(r.metadata,null,2);setPng(r.png);setJson(value);setMetaBlob(new Blob([value],{type:'application/json'}));setStatus(t('Packed successfully.','Ghép ảnh thành công.')+' '+r.metadata.width+' × '+r.metadata.height+' px · '+r.metadata.frames.length+' sprites');onComplete()}catch{setError(true);setStatus(t('Invalid image or grid exceeds limits. Check dimensions, file formats and settings.','Ảnh không hợp lệ hoặc lưới vượt giới hạn. Kiểm tra kích thước, định dạng và thiết lập.'))}finally{setBusy(false)}}
 function reset(){setFiles([]);setColumns('4');setPadding('2');if(input.current)input.current.value='';clear()}
 async function copy(){try{await navigator.clipboard.writeText(json);setError(false);setStatus(t('JSON copied.','Đã sao chép JSON.'))}catch{setError(true);setStatus(t('Select and copy the JSON manually.','Hãy chọn và sao chép JSON thủ công.'))}}
 return <section className="panel editor-panel"><form onSubmit={e=>{e.preventDefault();void run()}}><div className="editor-grid"><div className="utility-fields"><strong>{t('Sprite settings','Thiết lập sprite')}</strong>
 <div className="utility-field"><label htmlFor="sprite-files">{t('Select your sprite images','Chọn các ảnh sprite của bạn')}</label><input id="sprite-files" ref={input} type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>choose(e.target.files)}/><small>{t('PNG/JPEG/WebP · up to 50 files / 30 MiB total','PNG/JPEG/WebP · tối đa 50 tệp / tổng 30 MiB')}</small></div>
 {files.length>0&&<ol className="doc-files sprite-files">{files.map((f,i)=><li key={i}><span>{i+1}. {f.name}</span><div><button type="button" aria-label={t('Move up','Lên')+' '+(i+1)} disabled={busy||i===0} onClick={()=>move(i,-1)}>↑</button><button type="button" aria-label={t('Move down','Xuống')+' '+(i+1)} disabled={busy||i===files.length-1} onClick={()=>move(i,1)}>↓</button></div></li>)}</ol>}
 <div className="studio-two"><div className="utility-field"><label htmlFor="sprite-columns">{t('Columns (1–20)','Số cột (1–20)')}</label><input id="sprite-columns" value={columns} inputMode="numeric" disabled={busy} onChange={e=>{setColumns(e.target.value);clear()}}/></div><div className="utility-field"><label htmlFor="sprite-padding">{t('Padding (0–32 px)','Khoảng cách (0–32 px)')}</label><input id="sprite-padding" value={padding} inputMode="numeric" disabled={busy} onChange={e=>{setPadding(e.target.value);clear()}}/></div></div>
 </div><div><div className="section-heading"><strong>{t('Sprite sheet preview','Xem trước sprite sheet')}</strong></div><div className="sprite-preview">{pngUrl?<img src={pngUrl} alt={t('Generated sprite sheet','Sprite sheet đã tạo')}/>:<span>{t('Pack your images to see a preview','Ghép ảnh để xem trước')}</span>}</div>
 <div className="section-heading"><label htmlFor="sprite-json">{t('Frame coordinates (JSON)','Tọa độ khung (JSON)')}</label><button type="button" className="link-button" disabled={!json||busy} onClick={copy}>{t('Copy','Sao chép')}</button></div><textarea id="sprite-json" className="studio-output" readOnly spellCheck={false} value={json}/><div className="actions">{pngUrl&&<a className="secondary" download="toolora-sprites.png" href={pngUrl}>{t('Download PNG','Tải PNG')}</a>}{jsonUrl&&<a className="secondary" download="toolora-sprites.json" href={jsonUrl}>{t('Download JSON','Tải JSON')}</a>}</div></div></div>
 <div className="actions"><button type="submit" className="primary" disabled={busy||!files.length}>{busy?t('Packing…','Đang ghép…'):t('Pack sprites','Ghép sprite')}</button><button type="button" className="secondary" disabled={busy} onClick={reset}>{t('Reset','Đặt lại')}</button></div><p role="status" className={error?'error':'status'}>{status}</p></form><p className="muted">{t('Row-major grid, original pixel sizes, transparent background. Maximum 8192 px per side and 20 MP total. Coordinates are top-left pixels; frame indices are zero-based. Only static images; no uploads.','Lưới theo hàng, giữ kích thước pixel gốc, nền trong suốt. Tối đa 8192 px mỗi cạnh và tổng 20 MP. Tọa độ tính từ góc trái trên; chỉ số khung bắt đầu từ 0. Chỉ ảnh tĩnh; không tải lên.')}</p></section>
}
