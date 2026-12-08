import {test,expect} from '@playwright/test';
for(const [code,role,canRead] of [['1B23','ref',false],['1C23','judge',true],['1A23','admin',true]])test(`${role} nomination screen ${canRead?'shows':'hides'} private field notes`,async({page})=>{
 let privateReads=0;
 await page.route('https://example.supabase.co/**',route=>{if(route.request().url().includes('/judge_field_notes'))privateReads++;return route.fulfill({contentType:'application/json',body:'[]'});});
 await page.route(/\/src\/api(?:\.js)?(?:\?.*)?$/,async route=>{const response=await route.fetch();let source=await response.text();source=source.replace('export async function getMyEventRole(eventId) {',`export async function getMyEventRole(eventId) { return ${JSON.stringify(role)};`);await route.fulfill({response,body:source});});
 await page.goto('/?page=events',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Expand all',exact:true}).click();await page.getByRole('button',{name:/Highlander Summit/}).first().click();await page.getByRole('button',{name:'Staff login',exact:true}).click();for(const key of code)await page.getByRole('button',{name:key,exact:true}).click();
 await page.getByPlaceholder('e.g. Maharshi').fill('Field Ref');await page.getByPlaceholder('Required for exports').nth(0).fill('Field');await page.getByPlaceholder('Required for exports').nth(1).fill('Ref');await page.getByRole('button',{name:'Start logging',exact:true}).click();await page.getByRole('button',{name:'Close Quick Start'}).click();
 if(!await page.getByRole('button',{name:'Nominations',exact:true}).first().isVisible())await page.getByRole('button',{name:'More',exact:true}).click();
 await page.getByRole('button',{name:'Nominations',exact:true}).first().click();
 await expect(page.getByRole('button',{name:/Field note to judges/})).toBeVisible();
 if(canRead){await expect(page.getByText('Field notes to judges (0)',{exact:true})).toBeVisible();await page.getByText('Field notes to judges (0)',{exact:true}).click();await expect(page.getByRole('button',{name:'Export PDF',exact:true})).toBeDisabled();expect(privateReads).toBeGreaterThan(0);}
 else{await expect(page.getByText(/^Field notes to judges/)).toHaveCount(0);await expect(page.getByRole('button',{name:'Export PDF',exact:true})).toHaveCount(0);expect(privateReads).toBe(0);}
});
