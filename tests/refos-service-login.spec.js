import {test,expect} from '@playwright/test';
test('REF-OS full access skips personal profile and keeps its own directory identity',async({page})=>{
 await page.route('**/src/api.js*',async route=>{
  const response=await route.fetch();let body=await response.text();
  body=body.replace(/return \{ role: "ref", serverRole: "admin", isAdmin: true \};/,'return {role:"ref",serverRole:"admin",isAdmin:true,developer:"REF-OS"};');
  body=body.replace(/(async function getMyEventRole\(eventId\) \{\s*if \(E2E_MOCK\) return )null;/,'$1"admin";');
  await route.fulfill({response,body});
 });
 await page.route('https://example.supabase.co/**',route=>route.fulfill({contentType:'application/json',body:'[]'}));
 await page.goto('/?page=events');await page.getByRole('button',{name:'Expand all',exact:true}).click();await page.getByRole('button',{name:/Highlander Summit/}).first().click();
 await page.getByRole('button',{name:'Staff login',exact:true}).click();await page.getByRole('button',{name:'Admin login',exact:true}).click();await page.getByPlaceholder('Admin password').fill('test-admin');await page.getByRole('button',{name:'Enter',exact:true}).click();
 await expect(page.getByRole('button',{name:'Close Quick Start'})).toBeVisible();await page.getByRole('button',{name:'Close Quick Start'}).click();
 await expect(page.getByPlaceholder('e.g. Maharshi')).toHaveCount(0);
 await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('button',{name:'Event Command Center',exact:true}).click();
 await expect(page.getByText('REF-OS',{exact:true}).first()).toHaveText('REF-OS');
 await page.waitForFunction(()=>Object.keys(localStorage).some(key=>key.endsWith(':refos-service')&&JSON.parse(localStorage.getItem(key)).fullName==='REF-OS'));
});
