import {test,expect} from '@playwright/test';
test('NJ developer login requires a personal profile and uses it instead of the fixed developer identity',async({page})=>{
 let instrumented=false;
 await page.route('**/src/api.js*',async route=>{
  const response=await route.fetch();let body=await response.text();
  body=body.replace(/return \{ role: "ref", serverRole: "admin", isAdmin: true \};/,()=>{instrumented=true;return 'return { role: "ref", serverRole: "admin", isAdmin: true, developer: "NJ" };';});
  body=body.replace(/(async function getMyEventRole\(eventId\) \{\s*if \(E2E_MOCK\) return )null;/,'$1"admin";');
  await route.fulfill({response,body});
 });
 await page.route('https://example.supabase.co/**',route=>route.fulfill({contentType:'application/json',body:'[]'}));
 await page.goto('/?page=events');await page.getByRole('button',{name:'Expand all',exact:true}).click();
 await page.getByRole('button',{name:/Highlander Summit/}).first().click();
 await page.getByRole('button',{name:'Staff login',exact:true}).click();await page.getByRole('button',{name:'Admin login',exact:true}).click();
 await page.getByPlaceholder('Admin password').fill('test-admin');await page.getByRole('button',{name:'Enter',exact:true}).click();
 expect(instrumented).toBe(true);
 await expect(page.getByPlaceholder('e.g. Maharshi')).toBeVisible();
 await page.getByPlaceholder('e.g. Maharshi').fill('NJ Volunteer');
 await page.getByPlaceholder('Required for exports').nth(0).fill('Jordan');await page.getByPlaceholder('Required for exports').nth(1).fill('Smith');
 await page.getByRole('button',{name:'Start logging',exact:true}).click();await page.getByRole('button',{name:'Close Quick Start'}).click();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('refosIdentity:11111111-1111-4111-8111-111111111111')))).toMatchObject({nickname:'NJ Volunteer',fullName:'Jordan Smith'});
 await expect(page.locator('.refos-role:visible').first()).toHaveText('Developer');
});
