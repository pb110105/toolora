import {readFile,writeFile,readdir,rm} from 'node:fs/promises';
import {join,relative} from 'node:path';
import {createHash} from 'node:crypto';
import {tools,categories,href} from '../src/catalog/registry.ts';
const out='out';
const raw=process.env.TOOLORA_SITE_URL;
let site=null;if(raw){const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error('TOOLORA_SITE_URL must be an HTTPS origin');site=u.origin}
const headers={
 'X-Content-Type-Options':'nosniff',
 'X-Frame-Options':'DENY',
 'Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=()',
 'Cross-Origin-Resource-Policy':'same-origin'
};
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
let count=0;
async function walk(dir){for(const item of await readdir(dir,{withFileTypes:true})){const path=join(dir,item.name);if(item.isDirectory())await walk(path);else if(item.name.endsWith('.html')){
 let html=await readFile(path,'utf8');html=html.replace(/<meta http-equiv="Content-Security-Policy" content="[^"]*">/g,'');
 const hashes=new Set();for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(!/\bsrc\s*=/.test(m[1])&&m[2])hashes.add("'sha256-"+createHash('sha256').update(m[2]).digest('base64')+"'")}
 const policy=["default-src 'self'","script-src 'self' "+[...hashes].join(' '),"style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:","media-src 'self' blob:","font-src 'self' data:","connect-src 'self'","worker-src 'self' blob:","object-src 'none'","base-uri 'none'","frame-src 'none'","form-action 'self'"].join('; ');
 if(!html.includes('<head>'))throw Error('Missing head: '+path);
 html=html.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="'+esc(policy)+'">');
 await writeFile(path,html);count++;
 }}}
await walk(out);
const paths=['','tools','categories','privacy',...categories.filter(c=>tools.some(t=>t.category===c[0])).map(c=>'categories/'+c[0]),...tools.map(t=>'tools/'+t.slug)];
if(site){const urls=[site+'/',...['en','vi'].flatMap(l=>paths.map(p=>site+href(l,p)))];await writeFile(join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('')+'</urlset>\n');await writeFile(join(out,'robots.txt'),'User-agent: *\nDisallow:\nSitemap: '+site+'/sitemap.xml\n')}
else{await rm(join(out,'sitemap.xml'),{force:true});await writeFile(join(out,'robots.txt'),'User-agent: *\nDisallow: /\n')}
await writeFile(join(out,'_headers'),'/*\n'+Object.entries(headers).map(([k,v])=>'  '+k+': '+v+'\n').join('')+(!site?'  X-Robots-Tag: noindex, nofollow\n':'')+'\n/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n');
await writeFile(join(out,'release-info.json'),JSON.stringify({site,mode:site?'production-configured':'preview',htmlPages:count,tools:tools.length,securityHeaders:headers},null,2)+'\n');
console.log('Hardened',count,'HTML files with per-page script hashes; SEO:',site?'configured':'preview (noindex)');
