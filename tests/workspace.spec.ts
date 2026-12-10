import {test,expect} from '@playwright/test';
test('home and localized static routes',async({page})=>{
 await page.goto('/en/');await expect(page.getByRole('heading',{name:'One Place. Infinite Tools.'})).toBeVisible();await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.goto('/vi/tools/json-minifier/');await expect(page.locator('html')).toHaveAttribute('lang','vi');await expect(page.getByRole('heading',{name:'Nén JSON'})).toBeVisible();
 await page.reload();await expect(page.getByRole('heading',{name:'Nén JSON'})).toBeVisible();
 expect((await page.goto('/en/tools/not-real/'))?.status()).toBe(404);
});
test('JSON format, privacy and validation',async({page})=>{
 await page.goto('/en/tools/json-formatter/');
 const marker='TOOLORA_PRIVATE_TEST_987';const outgoing:string[]=[];
 page.on('request',r=>outgoing.push(r.url()+' '+(r.postData()??'')));
 await page.locator('#json-input').fill('{"x":"'+marker+'","n":90071992547409931}');
 await page.getByRole('button',{name:'Format JSON'}).click();
 await expect(page.locator('#json-output')).toHaveValue('{\n  "x": "'+marker+'",\n  "n": 90071992547409931\n}');
 await page.locator('#json-input').fill('{');await page.getByRole('button',{name:'Format JSON'}).click();await expect(page.getByRole('status')).toContainText('Invalid JSON');await expect(page.locator('#json-output')).toHaveValue('');
 expect(outgoing.every(x=>!x.includes(marker))).toBe(true);
 const stored=await page.evaluate(()=>JSON.stringify(localStorage));expect(stored).not.toContain(marker);
});
test('favorite persists and theme toggles',async({page})=>{
 await page.goto('/en/tools/json-formatter/');
 await page.getByRole('button',{name:'Favorite',exact:true}).click();
 await page.goto('/en/favorites/');await expect(page.getByRole('link',{name:/JSON Formatter/})).toBeVisible();
 await page.getByRole('button',{name:'Toggle theme'}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
});
test('search filters and layout fits viewport',async({page})=>{
 await page.goto('/en/tools/?q=minifier');await expect(page.getByRole('link',{name:/JSON Minifier/})).toBeVisible();await expect(page.getByRole('link',{name:/JSON Formatter/})).toHaveCount(0);
 await page.goto('/en/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
const cases=[
 ['json-validator','Valid JSON.'],['base64','WGluIGNow6BvIFRvb2xvcmEh'],['url-encoder-decoder','Xin%20ch%C3%A0o%3F%20a%3D1%26b%3D2'],['uuid-generator',/^[0-9a-f]{8}-[0-9a-f]{4}-4/],['word-counter',/Words .*: 5/],['case-converter','XIN CHÀO TOOLORA! HELLO WORLD.'],['remove-duplicate-lines','Apple\nBanana\napple'],['text-sorter','Item 1\nItem 10\nItem 2'],['percentage-calculator','50'],['ratio-calculator','2 : 3'],['date-difference','8 days'],['length-converter','32.808398950131 ft'],['mass-converter','22.046226218488 lb']
] as const;
for(const [slug,result] of cases)test('Sprint A tool: '+slug,async({page})=>{
 await page.goto('/en/tools/'+slug+'/');await page.getByRole('button',{name:'Load example'}).click();
 await page.getByRole('button',{name:/^(Run|Generate UUID|Validate JSON)$/}).click();
 await expect(page.locator('#util-output')).toHaveValue(result);
 await expect(page.getByRole('status')).toContainText('Processed successfully');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
 await page.getByRole('button',{name:'Reset',exact:true}).click();await expect(page.locator('#util-output')).toHaveValue('');
});
test('Vietnamese Base64 roundtrip and privacy',async({page})=>{
 await page.goto('/vi/tools/base64/');const marker='TOOLORA_TEST_đẹp🌏';const requests:string[]=[];page.on('request',req=>requests.push(req.url()+' '+(req.postData()??'')));
 await page.locator('#util-input').fill(marker);await page.getByRole('button',{name:'Thực hiện'}).click();const encoded=await page.locator('#util-output').inputValue();expect(encoded).not.toBe(marker);
 await page.locator('#util-mode').selectOption('decode');await page.locator('#util-input').fill(encoded);await page.getByRole('button',{name:'Thực hiện'}).click();await expect(page.locator('#util-output')).toHaveValue(marker);
 expect(requests.every(x=>!x.includes(marker)&&!x.includes(encoded))).toBe(true);
 expect(await page.evaluate(()=>JSON.stringify(localStorage))).not.toContain(marker);
});
