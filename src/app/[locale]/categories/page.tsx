import {pageMetadata} from '@/lib/seo';
import {isLocale} from '@/catalog/registry';import {notFound} from 'next/navigation';import {CategoryGrid} from '@/components/Directory';
export default async function Page({params}:{params:Promise<{locale:string}>}){const {locale}=await params;if(!isLocale(locale))notFound();return <><h1>{locale==='vi'?'Danh mục':'Categories'}</h1><CategoryGrid locale={locale}/></>}

export async function generateMetadata({params}:{params:Promise<{locale:string}>}){const {locale}=await params;return isLocale(locale)?pageMetadata(locale,"categories",locale==='vi'?"Danh mục":"Categories",locale==='vi'?"Khám phá công cụ Toolora theo danh mục.":"Browse Toolora tools by category.",true):{}}
