'use client';
import {createContext,useContext,useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {href,Locale,tools,matchTool,findCategory} from '@/catalog/registry';
import {Icon} from './Icon';
import { AuthButton } from './AuthButton';
type Workspace={favorites:string[];recent:string[];toggleFavorite:(id:string)=>void;record:(id:string)=>void;clearRecent:()=>void};
const Context=createContext<Workspace>({favorites:[],recent:[],toggleFavorite:()=>{},record:()=>{},clearRecent:()=>{}});
export const useWorkspace=()=>useContext(Context);
function readList(key:string){try{const val:unknown=JSON.parse(localStorage.getItem(key)??'[]');return Array.isArray(val)?val.filter((s):s is string=>typeof s==='string'&&tools.some(t=>t.id===s)).slice(0,50):[]}catch{return []}}
function store(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value))}catch{}}
export function AppShell({locale,children}:{locale:Locale;children:React.ReactNode}){
 const vi=locale==='vi',path=usePathname()??href(locale);
 const [favorites,setFavorites]=useState<string[]>([]),[recent,setRecent]=useState<string[]>([]),[dark,setDark]=useState(false),[menu,setMenu]=useState(false),[query,setQuery]=useState(''),[focus,setFocus]=useState(false);
 useEffect(()=>{setFavorites(readList('toolora:favorites'));setRecent(readList('toolora:recent'));let d=false;try{d=localStorage.getItem('toolora:theme')==='dark'}catch{}setDark(d);document.documentElement.dataset.theme=d?'dark':'light';},[]);
 useEffect(()=>{const slug=path.match(/\/tools\/([^/]+)\/?$/)?.[1];const tool=tools.find(t=>t.slug===slug);if(tool)setRecent(old=>{const next=[tool.id,...old.filter(id=>id!==tool.id)].slice(0,20);store('toolora:recent',next);return next;});},[path]);
 function toggleFavorite(id:string){setFavorites(old=>{const next=old.includes(id)?old.filter(x=>x!==id):[...old,id];store('toolora:favorites',next);return next})}
 function record(id:string){setRecent(old=>{const next=[id,...old.filter(x=>x!==id)].slice(0,20);store('toolora:recent',next);return next})}
 const clearRecent=()=>{setRecent([]);store('toolora:recent',[])};
 const nav=[['','home',vi?'Trang chủ':'Home'],['tools','grid',vi?'Tất cả công cụ':'All tools'],['categories','layers',vi?'Danh mục':'Categories'],['favorites','star',vi?'Yêu thích':'Favorites'],['recent','clock',vi?'Gần đây':'Recent']];
 const switchLocale=path.replace(/^\/(en|vi)(?=\/|$)/,'/'+(vi?'en':'vi'));
 const matches=tools.filter(t=>matchTool(t,query));
 return <Context.Provider value={{favorites,recent,toggleFavorite,record,clearRecent}}>
 <a className="skip" href="#main">{vi?'Đến nội dung':'Skip to content'}</a>
 <header className="topbar"><a className="brand" href={href(locale)}><img src="/brand/logo.webp" alt="" width="34" height="38"/><span>Toolora</span></a>
 <div className="top-search">
 <form className="searchbox" action={href(locale,'tools')}><Icon name="search"/><input name="q" value={query} onChange={e=>setQuery(e.target.value)} onFocus={()=>setFocus(true)} onBlur={()=>setTimeout(()=>setFocus(false),150)} onKeyDown={e=>{if(e.key==='Escape')setFocus(false)}} placeholder={vi?'Tìm công cụ...':'Search tools...'} aria-label={vi?'Tìm công cụ':'Search tools'}/><kbd>↵</kbd></form>
 {focus&&query.trim()&&<div className="search-results">{matches.length?matches.slice(0,8).map(t=><a key={t.id} href={href(locale,'tools/'+t.slug)}><Icon name={findCategory(t.category)?.[3]??"code"}/><span>{t[locale].name}</span><Icon name="arrow"/></a>):<p>{vi?'Không tìm thấy công cụ':'No matching tools'}</p>}</div>}
 </div>
<div className="header-actions"><AuthButton locale={locale}/><a className="icon-btn locale" href={switchLocale} hrefLang={vi?'en':'vi'} aria-label={vi?'Switch to English':'Chuyển sang tiếng Việt'}>{vi?'EN':'VI'}</a><button className="icon-btn" aria-label={vi?'Đổi giao diện':'Toggle theme'} onClick={()=>{const next=!dark;setDark(next);document.documentElement.dataset.theme=next?'dark':'light';try{localStorage.setItem('toolora:theme',next?'dark':'light')}catch{}}}><Icon name={dark?'sun':'moon'}/></button><button className="icon-btn mobile-menu" aria-label={vi?'Menu':'Menu'} aria-expanded={menu} aria-controls="workspace-sidebar" onClick={()=>setMenu(!menu)}><Icon name="menu"/></button></div>
 </header>
 <div className="app-layout"><aside id="workspace-sidebar" className={'sidebar '+(menu?'open':'')}><form className="mobile-search searchbox" action={href(locale,'tools')}><Icon name="search"/><input name="q" aria-label={vi?'Tìm công cụ':'Search tools'} placeholder={vi?'Tìm công cụ...':'Search tools...'}/></form><div className="side-heading">{vi?'KHÔNG GIAN LÀM VIỆC':'WORKSPACE'}</div><nav aria-label={vi?'Điều hướng chính':'Main navigation'}>{nav.map(([p,i,n])=>{const url=href(locale,p);const active=p?path.startsWith(url):path===url;return <a key={p} href={url} className={active?'active':''} aria-current={active?'page':undefined}><Icon name={i}/>{n}</a>})}</nav><div className="sidebar-footer"><a href={href(locale,'privacy')}><Icon name="shield"/>{vi?'Quyền riêng tư':'Privacy'}</a><small>Toolora · v0.6.0 RC.2</small></div></aside><main id="main" tabIndex={-1} className="main-content">{children}<footer>© Toolora · {vi?'Nền tảng công cụ trực tuyến':'Online tools workspace'} · <a href={href(locale,'privacy')}>{vi?'Quyền riêng tư':'Privacy'}</a> · <a href={href(locale,'terms')}>{vi?'Điều khoản':'Terms'}</a></footer></main></div>
 </Context.Provider>
}
