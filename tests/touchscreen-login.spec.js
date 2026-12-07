import {test,expect} from '@playwright/test';
test('access-code screen avoids the mobile keyboard and accepts the touchscreen keypad',async({page,isMobile})=>{
 await page.route('https://example.supabase.co/**',route=>route.fulfill({contentType:'application/json',body:'[]'}));
 await page.goto('/?page=events');await page.getByRole('button',{name:'Expand all',exact:true}).click();await page.getByRole('button',{name:/Highlander Summit/}).first().click();await page.getByRole('button',{name:'Staff login',exact:true}).click();
 const input=page.getByRole('textbox',{name:'Event access code',exact:true});
 await expect(input).toHaveAttribute('inputmode','none');
 await expect(input).not.toBeFocused();
 if(isMobile){await input.tap();await expect(input).not.toBeFocused();}
 for(const key of ['1','A','2','3'])await page.getByRole('button',{name:key,exact:true}).click();
 await expect(page.getByRole('heading',{name:'Set up your profile',exact:true})).toBeVisible();
});
