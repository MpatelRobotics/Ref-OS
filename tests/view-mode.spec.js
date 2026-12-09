import {test,expect} from '@playwright/test';

async function login(page,code='1A23'){
 if(code==='1A23')await page.route('**/src/api.js*',async route=>{const response=await route.fetch();const body=(await response.text()).replace('export async function getMyEventRole(eventId) {',`export async function getMyEventRole(eventId) {return 'admin';`);await route.fulfill({response,body});});
 await page.goto('/?page=events',{waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:'Expand all',exact:true}).click();
 await page.getByRole('button',{name:/Highlander Summit/}).first().click();
 await page.getByRole('button',{name:'Staff login',exact:true}).click();
 for(const key of code)await page.getByRole('button',{name:key,exact:true}).click();
 await page.getByPlaceholder('e.g. Maharshi').fill('Alex');
 await page.getByPlaceholder('Required for exports').nth(0).fill('Alex');await page.getByPlaceholder('Required for exports').nth(1).fill('Referee');
 await page.getByRole('button',{name:'Start logging',exact:true}).click();await page.getByRole('button',{name:'Close Quick Start'}).click();
}

test('simple mode limits desktop and mobile sections, moves out of advanced pages, and restores advanced',async({page},info)=>{
 await page.goto('/?page=events',{waitUntil:'domcontentloaded'});
 await expect(page.getByRole('link',{name:'Judge login',exact:true})).toHaveCount(0);
 await login(page);
 await page.getByRole('button',{name:'Settings',exact:true}).click();await expect(page.getByRole('radio',{name:'Advanced',exact:true})).toBeChecked();await page.getByRole('button',{name:'Settings',exact:true}).click();
 const nav=page.locator('nav[aria-label="Main navigation"]');
 await expect(nav.getByRole('button',{name:'Judging',exact:true,includeHidden:true})).toHaveCount(0);
 await expect(nav.getByRole('button',{name:'Alliances',exact:true,includeHidden:true})).toHaveCount(1);
 if(info.project.name==='mobile-webkit')await page.getByRole('button',{name:'More',exact:true}).click();
 await page.getByRole('button',{name:'Alliances',exact:true}).click();
 await page.getByRole('button',{name:'Settings',exact:true}).click();
 await page.getByRole('radio',{name:'Simple',exact:true}).check();
 await expect(page.getByRole('radio',{name:'Simple',exact:true})).toBeChecked();
 await page.getByRole('button',{name:'Settings',exact:true}).click();
 for(const name of ['Alliances','Rankings'])await expect(nav.getByRole('button',{name,exact:true,includeHidden:true})).toHaveCount(0);
 for(const name of ['Matches','Teams','Robots','Nominations','Lost & Found'])await expect(nav.getByRole('button',{name,exact:true,includeHidden:true})).toHaveCount(1);
 await expect(nav.locator('button[aria-label="Matches"]')).toHaveAttribute('aria-current','page');
 expect(await page.evaluate(()=>localStorage.getItem('refosViewMode:admin'))).toBe('simple');
 if(info.project.name==='mobile-webkit'){
  await page.getByRole('button',{name:'More',exact:true}).click();
  await expect(page.getByRole('button',{name:'Alliances',exact:true})).toHaveCount(0);
  await expect(page.getByRole('button',{name:'Lost & Found',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Nominations',exact:true}).click();
 }
 await page.getByRole('button',{name:'Settings',exact:true}).click();await page.getByRole('radio',{name:'Advanced',exact:true}).check();
 await expect(nav.getByRole('button',{name:'Alliances',exact:true,includeHidden:true})).toHaveCount(1);
 await expect(nav.getByRole('button',{name:'Lost & Found',exact:true,includeHidden:true})).toHaveCount(1);
});

test('staff default to simple and advanced does not grant additional role access',async({page})=>{
 await login(page,'1B23');
 const nav=page.locator('nav[aria-label="Main navigation"]');
 await expect(nav.getByRole('button',{name:'Judging',exact:true,includeHidden:true})).toHaveCount(0);
 await expect(nav.getByRole('button',{name:'Alliances',exact:true,includeHidden:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Settings',exact:true}).click();await expect(page.getByRole('radio',{name:'Simple',exact:true})).toBeChecked();
 await page.getByRole('radio',{name:'Advanced',exact:true}).check();
 await expect(nav.getByRole('button',{name:'Alliances',exact:true,includeHidden:true})).toHaveCount(1);
 await expect(nav.getByRole('button',{name:'Rankings',exact:true,includeHidden:true})).toHaveCount(0);
});
