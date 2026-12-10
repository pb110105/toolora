import '@/styles/globals.css';
import {isLocale,locales} from '@/catalog/registry';
import {AppShell} from '@/components/AppShell';
import {notFound} from 'next/navigation';
import type {Metadata} from 'next';
import {siteOrigin} from '@/lib/seo';
export const dynamicParams=false;
export function generateStaticParams(){return locales.map(locale=>({locale}));}
export const metadata:Metadata={title:{default:'Toolora — One Place. Infinite Tools.',template:'%s | Toolora'},description:'Browser-based tools for work and everyday tasks.',robots:{index:!!siteOrigin(),follow:!!siteOrigin()},icons:{icon:'/brand/logo.webp'}};
export default async function Layout({children,params}:{children:React.ReactNode;params:Promise<{locale:string}>}){
 const {locale}=await params;if(!isLocale(locale))notFound();
 return <html lang={locale} suppressHydrationWarning><body><AppShell locale={locale}>{children}</AppShell></body></html>;
}
