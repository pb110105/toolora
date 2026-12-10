import {createServer} from 'node:http';
import {readFile,stat,realpath} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=await realpath(resolve('out'));
const info=JSON.parse(await readFile(resolve(root,'release-info.json'),'utf8').catch(()=>'{ "mode":"preview" }'));
const security={'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=(), usb=(), accelerometer=(), gyroscope=(), magnetometer=()','Cross-Origin-Resource-Policy':'same-origin',...(info.mode==='preview'?{'X-Robots-Tag':'noindex, nofollow'}:{})};
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8','.xml':'application/xml; charset=utf-8','.ico':'image/x-icon','.woff2':'font/woff2'};
createServer(async(req,res)=>{
 if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405,{...security,Allow:'GET, HEAD','Cache-Control':'no-store'});res.end();return}
 try{
  const url=new URL(req.url,'http://localhost');
  let path=resolve(root,'.'+decodeURIComponent(url.pathname));
  if(path!==root&&!path.startsWith(root+sep))throw Error();
  if((await stat(path)).isDirectory())path=resolve(path,'index.html');
  path=await realpath(path);if(!path.startsWith(root+sep))throw Error();
  const content=await readFile(path);res.writeHead(200,{...security,'Cache-Control':url.pathname.startsWith('/_next/static/')?'public, max-age=31536000, immutable':'no-cache','Content-Type':mime[extname(path)]??'application/octet-stream'});res.end(req.method==='HEAD'?undefined:content);
 }catch{if(!res.headersSent)res.writeHead(404,{...security,'Cache-Control':'no-cache','Content-Type':'text/html; charset=utf-8'});try{res.end(req.method==='HEAD'?undefined:await readFile(resolve(root,'404.html')))}catch{res.end(req.method==='HEAD'?undefined:'Not found')}}
}).listen(4173,'127.0.0.1',()=>console.log('Static export server: http://127.0.0.1:4173'));
