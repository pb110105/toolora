
import {tools,categories} from '../src/catalog/registry.ts';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

assert.equal(new Set(tools.map(t=>t.id)).size,tools.length);
assert.equal(new Set(tools.map(t=>t.slug)).size,tools.length);

for(const t of tools){
  assert(categories.some(c=>c[0]===t.category));
  assert(t.en.name&&t.vi.name&&t.en.desc&&t.vi.desc);
}

const catalog=readFileSync(
  new URL('../docs/Toolora_Master_Tool_Catalog.md',import.meta.url),
  'utf8'
);

const planned=[
  ...catalog.matchAll(/^\| ([A-Z]+-\d+) .*?\| P1 \|$/gm)
].map(m=>m[1]);

assert.equal(planned.length,40,'MVP list must contain exactly 40 P1 IDs');

for(const id of planned){
  assert(tools.some(t=>t.id===id),'Missing MVP tool: '+id);
}

const catalogIds=new Set(
  [...catalog.matchAll(/^\| ([A-Z]+-\d+) /gm)]
  .map(m=>m[1])
);

for(const t of tools){
  assert(catalogIds.has(t.id),'Unknown tool: '+t.id);
}

console.log(
  'Registry valid:',
  tools.length,
  'available tools;',
  categories.length,
  'categories'
);
