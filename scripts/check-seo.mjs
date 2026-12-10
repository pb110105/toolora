import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {tools,categories} from '../src/catalog/registry.ts';
const info=JSON.parse(await readFile('out/release-info.json','utf8'));
const read=p=>readFile('out/'+p,'utf8');
const html=await read('en/tools/json-formatter/index.html');
const vi=await read('vi/tools/json-formatter/index.html');
const robots=await read('robots.txt');
if(info.mode==='preview'){
 assert(html.includes('noindex'));assert(robots.includes('Disallow: /'));
 await assert.rejects(read('sitemap.xml'));
}else{
 const url=info.site;
 assert(html.includes('rel="canonical" href="'+url+'/en/tools/json-formatter/"'));
 assert(vi.includes('rel="canonical" href="'+url+'/vi/tools/json-formatter/"'));
 assert(html.includes('hreflang="vi" href="'+url+'/vi/tools/json-formatter/"')||html.includes('hrefLang="vi" href="'+url+'/vi/tools/json-formatter/"'));
 assert(robots.includes('Sitemap: '+url+'/sitemap.xml'));
 const sitemap=await read('sitemap.xml');
 assert.equal([...sitemap.matchAll(/<loc>/g)].length,1+2*(4+tools.length+categories.filter(c=>tools.some(t=>t.category===c[0])).length));
 for(const path of ['/terms/','/favorites/','/recent/','/categories/video/','/categories/web-games/'])assert(!sitemap.includes(path),path);
 assert((await read('en/terms/index.html')).includes('noindex'));
}
console.log('SEO assertions passed:',info.mode);
