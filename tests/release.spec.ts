import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {tools} from '../src/catalog/registry';
test('release response headers and enforced CSP',async({page,request})=>{
 const response=await page.goto('/en/tools/json-formatter/');
 expect(response?.headers()['x-content-type-options']).toBe('nosniff');
 expect(response?.headers()['x-frame-options']).toBe('DENY');
 expect(response?.headers()['referrer-policy']).toBe('no-referrer');
 const policy=await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
 expect(policy).toContain("script-src 'self' 'sha256-");expect(policy?.split(';').find(x=>x.trim().startsWith('script-src'))).not.toContain('unsafe-inline');
 const injected=await page.evaluate(()=>{const s=document.createElement('script');s.textContent='document.documentElement.dataset.injected="yes"';document.head.append(s);return document.documentElement.dataset.injected});
 expect(injected).toBeUndefined();
 expect((await request.post('/en/')).status()).toBe(405);
 expect((await request.get('/en/tools/not-real/')).status()).toBe(404);
});
test('preview privacy and terms pages are reachable',async({page})=>{
 for(const locale of ['en','vi']){
  await page.goto('/'+locale+'/terms/');await expect(page.locator('h1')).toBeVisible();
  expect(await page.locator('meta[name="robots"]').getAttribute('content')).toContain('noindex');
  await page.goto('/'+locale+'/privacy/');await expect(page.locator('h1')).toBeVisible();
 }
});
for(const path of ['/en/','/vi/',...tools.map(t=>'/en/tools/'+t.slug+'/'),'/vi/tools/csv-to-excel/','/vi/tools/image-resize/']){
 test('WCAG automated scan '+path,async({page})=>{
  await page.goto(path);await expect(page.locator('h1')).toBeVisible();
  const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
  expect(result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))).toEqual([]);
 });
}
