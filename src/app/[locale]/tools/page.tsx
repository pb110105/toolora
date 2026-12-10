import {pageMetadata} from '@/lib/seo';
import {isLocale} from '@/catalog/registry';import {notFound} from 'next/navigation';import {Directory} from '@/components/Directory';
export default async function Page({params}:{params:Promise<{locale:string}>}){const {locale}=await params;if(!isLocale(locale))notFound();return <Directory locale={locale}/>}

export async function generateMetadata({params}:{params:Promise<{locale:string}>}){const {locale}=await params;return isLocale(locale)?pageMetadata(locale,"tools",locale==='vi'?"Tất cả công cụ":"All tools",locale==='vi'?"Khám phá 40 công cụ Toolora không cần tài khoản.":"Explore all 40 Toolora tools without an account.",true):{}}
