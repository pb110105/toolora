import {tools,categories} from '../src/catalog/registry.ts';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:4173';
let checked=0;
for(const locale of ['en','vi']){
 const paths=['','tools','categories','recent','favorites','privacy','terms',...tools.map(t=>'tools/'+t.slug),...categories.map(c=>'categories/'+c[0])];
 for(const path of paths){
  const res=await fetch(base+'/'+locale+'/'+(path?path+'/':''));
  assert.equal(res.status,200,path);const html=await res.text();assert.match(html,new RegExp('<html lang="'+locale+'"'));
  if(path.startsWith('tools/')){const tool=tools.find(t=>path==='tools/'+t.slug);assert(html.includes(tool[locale].name.replace(/&/g,"&amp;")),path);}
  checked++;
 }
}
assert.equal((await fetch(base+'/en/tools/nonexistent/')).status,404);
console.log('Static HTTP checks passed:',checked,'localized pages + 404');
