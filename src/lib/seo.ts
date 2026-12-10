import type {Metadata} from 'next';
import {Locale,href} from '@/catalog/registry';
export function siteOrigin(value=process.env.TOOLORA_SITE_URL):string|null{
 if(!value)return null;const u=new URL(value);
 if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('TOOLORA_SITE_URL must be an HTTPS origin without path, query or credentials');
 return u.origin;
}
export function pageMetadata(locale:Locale,path:string,title:string,description:string,index=true):Metadata{
 const site=siteOrigin(),url=site?site+href(locale,path):undefined;
 return {title,description,robots:{index:!!site&&index,follow:!!site&&index},...(site?{alternates:{canonical:url,languages:{en:site+href('en',path),vi:site+href('vi',path),'x-default':site+href('en',path)}},openGraph:{type:'website',siteName:'Toolora',title,description,url,locale:locale==='vi'?'vi_VN':'en_US',alternateLocale:[locale==='vi'?'en_US':'vi_VN']},twitter:{card:'summary',title,description}}:{})};
}
export function rootMetadata():Metadata{
 const site=siteOrigin(),title='Toolora — One Place. Infinite Tools.',description='Choose your language and explore 40 browser-based tools.';
 return {title,description,robots:{index:!!site,follow:!!site},...(site?{alternates:{canonical:site+'/',languages:{en:site+'/en/',vi:site+'/vi/','x-default':site+'/'}},openGraph:{type:'website',siteName:'Toolora',title,description,url:site+'/'}}:{})}
}
