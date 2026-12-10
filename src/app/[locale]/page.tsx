import {pageMetadata} from '@/lib/seo';
import {isLocale,href,tools} from '@/catalog/registry';
import {notFound} from 'next/navigation';
import {Hero} from '@/components/Hero';
import {CategoryGrid,ToolCard,WorkspacePanels} from '@/components/Directory';
export default async function Page({params}:{params:Promise<{locale:string}>}){const {locale}=await params;if(!isLocale(locale))notFound();const vi=locale==='vi';return <><Hero locale={locale}/><h2>{vi?'Không gian làm việc':'Your workspace'}</h2><WorkspacePanels locale={locale}/><div className="section-heading"><h2>{vi?'Công cụ hiện có':'Available tools'}</h2><a className="view-link" href={href(locale,'tools')}>{vi?'Xem tất cả':'View all'} →</a></div><div className="tool-grid">{tools.map(tool=><ToolCard key={tool.id} locale={locale} tool={tool}/>)}</div><div className="section-heading"><h2>{vi?'Khám phá theo danh mục':'Explore by category'}</h2><a className="view-link" href={href(locale,'categories')}>{vi?'Tất cả danh mục':'All categories'} →</a></div><CategoryGrid locale={locale}/></>}

export async function generateMetadata({params}:{params:Promise<{locale:string}>}){const {locale}=await params;return isLocale(locale)?pageMetadata(locale,"",locale==='vi'?"Một điểm đến. Vô hạn công cụ.":"One Place. Infinite Tools.",locale==='vi'?"40 công cụ trực tuyến miễn phí cho công việc, lập trình và tác vụ hằng ngày.":"40 free browser-based tools for work, development and everyday tasks.",true):{}}
