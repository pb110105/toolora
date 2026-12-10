import {pageMetadata} from '@/lib/seo';
import {isLocale} from '@/catalog/registry';import {notFound} from 'next/navigation';import {SavedTools} from '@/components/Directory';

export default async function Page({params}:{params:Promise<{locale:string}>}){const {locale}=await params;if(!isLocale(locale))notFound();return <SavedTools locale={locale} kind="recent"/>}

export async function generateMetadata({params}:{params:Promise<{locale:string}>}){const {locale}=await params;return isLocale(locale)?pageMetadata(locale,"recent",locale==='vi'?"Công cụ gần đây":"Recent tools",locale==='vi'?"Công cụ vừa dùng trên thiết bị của bạn.":"Your recently used tools on this device.",false):{}}
