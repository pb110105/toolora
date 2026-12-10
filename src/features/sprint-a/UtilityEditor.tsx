'use client';
import {useState} from 'react';
import {Locale,Tool,href,tools,findCategory,categoryName} from '@/catalog/registry';
import {Icon} from '@/components/Icon';
import {ToolCard} from '@/components/Directory';
import {useWorkspace} from '@/components/AppShell';
import {configs} from './config';
import {execute,ErrorCode,Values} from './logic';
const errors:Record<ErrorCode,[string,string]>={
 EMPTY:['Enter input first.','Nhập dữ liệu trước.'], LIMIT:['Input exceeds processing limits.','Dữ liệu vượt giới hạn xử lý.'],INVALID:['Invalid input. Check the format or values.','Dữ liệu không hợp lệ. Kiểm tra định dạng hoặc giá trị.'],ZERO:['Division by zero is undefined.','Không thể chia cho 0.'],INTEGER:['Enter positive safe integers.','Nhập số nguyên dương trong miền an toàn.'],RANGE:['Value is outside the supported range.','Giá trị ngoài phạm vi hỗ trợ.'],CRYPTO:['Secure random generation is unavailable.','Không có bộ sinh số ngẫu nhiên an toàn.']
};
export function UtilityEditor({tool,locale}:{tool:Tool;locale:Locale}){
 const vi=locale==='vi',i=vi?1:0,config=configs[tool.id],cat=findCategory(tool.category)!;
 const [values,setValues]=useState<Values>({...config.defaults}),[output,setOutput]=useState(''),[message,setMessage]=useState(''),[error,setError]=useState(false),[done,setDone]=useState(false);
 const {favorites,toggleFavorite,record}=useWorkspace(),fav=favorites.includes(tool.id);
 function change(next:Values){setValues(next);setOutput('');setMessage('');setError(false);setDone(false)}
 function run(){const result=execute(tool.id,values,locale);record(tool.id);setDone(result.ok);setError(!result.ok);if(result.ok){let value=result.value;if(tool.id==='CAL-001'&&values.mode!=='of')value+=' %';if(tool.id==='CAL-003')value+=vi?' ngày':' days';if(tool.id.startsWith('CON-'))value+=' '+values.to;setOutput(value);setMessage(vi?'Xử lý thành công.':'Processed successfully.')}else{setOutput('');setMessage(errors[result.code][i])}}
 async function copy(){try{await navigator.clipboard.writeText(output);setMessage(vi?'Đã sao chép.':'Copied.');setError(false)}catch{setMessage(vi?'Hãy chọn và sao chép kết quả.':'Select and copy the result manually.');setError(true)}}
 const action=tool.id==='DEV-006'?(vi?'Tạo UUID':'Generate UUID'):tool.id==='DEV-003'?(vi?'Kiểm tra JSON':'Validate JSON'):(vi?'Thực hiện':'Run');
 return <><nav className="breadcrumb"><a href={href(locale,'tools')}>{vi?'Tất cả công cụ':'All tools'}</a> / <a href={href(locale,'categories/'+cat[0])}>{categoryName(cat,locale)}</a> / {tool[locale].name}</nav>
 <div className="page-title tool-title"><span className="tool-icon"><Icon name={cat[3]} size={32}/></span><div><h1>{tool[locale].name}</h1><p>{tool[locale].desc}</p></div><button aria-label={vi?'Yêu thích':'Favorite'} aria-pressed={fav} className={'icon-btn '+(fav?'selected':'')} onClick={()=>toggleFavorite(tool.id)}><Icon name="star" filled={fav}/></button></div>
 <section className="panel editor-panel">
 <form onSubmit={e=>{e.preventDefault();run()}}>
 <div className="editor-grid"><div className="utility-fields"><div className="section-heading"><strong>{vi?'Thiết lập':'Settings'}</strong><button type="button" className="link-button" onClick={()=>change({...config.defaults,...config.example})}>{vi?'Dữ liệu mẫu':'Load example'}</button></div>
 {config.fields.filter(f=>!(tool.id==='CAL-002'&&f.key==='c'&&values.mode!=='solve')).map(f=><div className="utility-field" key={f.key}><label htmlFor={'util-'+f.key}>{f.label[i]}</label>{f.type==='textarea'?<textarea id={'util-'+f.key} value={values[f.key]??''} spellCheck={false} maxLength={1000000} onChange={e=>change({...values,[f.key]:e.target.value})}/>:f.type==='select'?<select id={'util-'+f.key} value={values[f.key]} onChange={e=>change({...values,[f.key]:e.target.value})}>{f.options!.map(o=><option key={o.value} value={o.value}>{o.label[i]}</option>)}</select>:<input id={'util-'+f.key} type={f.type} inputMode={f.type==='text'?'decimal':undefined} value={values[f.key]??''} onChange={e=>change({...values,[f.key]:e.target.value})}/>}</div>)}
 </div><div><div className="section-heading"><label htmlFor="util-output">{vi?'Kết quả':'Output'}</label><button type="button" className="link-button" disabled={!done||!output} onClick={copy}>{vi?'Sao chép':'Copy'}</button></div><textarea id="util-output" value={output} readOnly spellCheck={false} placeholder={vi?'Kết quả sẽ xuất hiện ở đây...':'Your result appears here...'}/></div></div>
 <div className="actions"><button type="submit" className="primary">{action}</button><button type="button" className="secondary" onClick={()=>change({...config.defaults})}>{vi?'Đặt lại':'Reset'}</button></div><p className={error?'error':'status'} role="status">{message}</p>
 </form></section><p className="muted">{config.note[i]} {vi?'Xử lý trên thiết bị của bạn, không gửi dữ liệu.':'Processed on your device, without sending your input.'}</p>
 <h2>{vi?'Công cụ liên quan':'Related tools'}</h2><div className="tool-grid">{tools.filter(t=>t.id!==tool.id&&t.category===tool.category).map(t=><ToolCard key={t.id} tool={t} locale={locale}/>)}</div></>
}
