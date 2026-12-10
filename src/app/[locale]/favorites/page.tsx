import {pageMetadata} from '@/lib/seo';
import {isLocale} from '@/catalog/registry';import {notFound} from 'next/navigation';import {SavedTools} from '@/components/Directory';

export default async function Page({params}:{params:Promise<{locale:string}>}){const {locale}=await params;if(!isLocale(locale))notFound();return <SavedTools locale={locale} kind="favorites"/>}

export async function generateMetadata({params}:{params:Promise<{locale:string}>}){const {locale}=await params;return isLocale(locale)?pageMetadata(locale,"favorites",locale==='vi'?"Yêu thích":"Favorites",locale==='vi'?"Công cụ được lưu trên thiết bị của bạn.":"Your saved tools on this device.",false):{}}
