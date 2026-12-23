import {test,expect} from '@playwright/test';
const id='11111111-1111-4111-8111-111111111111',marketId='a1100000-0000-4000-8000-000000000001';
async function setup(page,{signedIn=true,developer=true,delayedQuote=false}={}){
 const timestamp=new Date().toISOString();
 const account={user_id:id,alias:'REF-11111111',credits:10000,paused_until:null};
 const market={id:marketId,title:'DEMO: Will Circuit Foxes win the scrimmage?',description:'Fictional teaching scenario. No actual teams or competition results.',resolution_rules:'Yes if Circuit Foxes win the fictional scenario. Otherwise No. Missing evidence is Void.',closes_at:new Date(Date.now()+86400000).toISOString(),status:'open',yesPrice:50,volume:0,revision:0,demo:true};
 const snapshot={account,markets:[market],positions:[],trades:[],chart:[{market_id:marketId,yes_price:50,created_at:timestamp}],ledger:[{id:1,kind:'starting',delta:10000,created_at:timestamp}],leaderboard:[{alias:'REF-11111111',me:true,equity:10000}],audit:[],checkedAt:timestamp};
 let traded=0,releaseQuote;const quoteGate=delayedQuote?new Promise(resolve=>{releaseQuote=resolve;}):Promise.resolve();page.on('pageerror',error=>{throw error;});
 await page.route('https://ref-test.supabase.co/**',async route=>{
  const url=new URL(route.request().url()),body=route.request().postDataJSON();
  const json=value=>route.fulfill({status:200,contentType:'application/json',body:JSON.stringify(value)});
  if(url.pathname.includes('/auth/v1/user'))return json({id,aud:'authenticated',role:'authenticated',created_at:timestamp,app_metadata:{},user_metadata:{}});
  if(url.pathname.includes('/rpc/ref_bootstrap'))return developer?json(account):route.fulfill({status:403,contentType:'application/json',body:JSON.stringify({message:'Developer access required for REF.'})});
  if(url.pathname.includes('/rpc/ref_snapshot'))return json(snapshot);
  if(url.pathname.includes('/rpc/ref_quote')){await quoteGate;return json({creditDelta:-52,fee:1,revision:0,expiresAt:new Date(Date.now()+30000).toISOString(),yesPrice:50.05});}
  if(url.pathname.includes('/rpc/ref_trade')){traded++;expect(body.p_quantity).toBe(1);expect(body.p_side).toBe('yes');account.credits=9948;market.yesPrice=50.05;market.volume=1;market.revision=1;snapshot.positions=[{market_id:marketId,yes_qty:1,no_qty:0}];snapshot.ledger.push({id:2,kind:'trade',delta:-52,created_at:timestamp});snapshot.chart.push({market_id:marketId,yes_price:50.05,created_at:new Date().toISOString()});return json({creditDelta:-52});}
  if(url.pathname.includes('/rpc/list_refos_event_branding'))return json([{event_id:id,event_name:'Demo integration event'}]);
  if(url.pathname.includes('/rpc/ref_create_market')){expect(body.p_title).toBe('Will the demo build finish?');return json(marketId);}
  if(url.pathname.includes('/functions/v1/vex-event-lookup')){expect(body.action).toBe('ref-forecast');return json({yesEstimate:63,teams:[{number:'1A',season:{wins:8,losses:2,ties:0},event:{wins:3,losses:2,ties:0},seasonUpdatedAt:timestamp}],message:'Estimate from published records; not an official result.',method:'Uncalibrated relative-strength comparison.',code:'RE-V5RC-26-12345',checkedAt:timestamp,sources:['Saved emcee season statistics','VEX Events API qualification standings']});}
  return route.fulfill({status:400,contentType:'application/json',body:JSON.stringify({message:'Unexpected test endpoint: '+url.pathname})});
 });
 if(signedIn)await page.addInitScript(({id})=>{localStorage.setItem('sb-ref-test-auth-token',JSON.stringify({access_token:'test-access-token',refresh_token:'test-refresh-token',token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,user:{id,aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{}}}));},{id});
 await page.goto('/ref/',{waitUntil:'domcontentloaded'});return {traded:()=>traded,releaseQuote};
}
test('authenticated developer can review a virtual order, trade and inspect portfolio',async({page})=>{
 const context=await setup(page);await expect(page.getByRole('heading',{name:'Explore the demo markets'})).toBeVisible({timeout:30000});await expect(page.getByText('10,000 RC',{exact:true})).toBeVisible();
 await expect(page.getByText('FICTIONAL DEMO - NOT A COMPETITION RESULT')).toBeVisible();await page.getByRole('button',{name:'Review order',exact:true}).click();await expect(page.getByRole('heading',{name:'Review virtual order'})).toBeVisible();expect(context.traded()).toBe(0);
 await page.getByRole('button',{name:'Confirm virtual trade',exact:true}).click();await expect(page.getByRole('status')).toContainText('Virtual buy complete');expect(context.traded()).toBe(1);await expect(page.getByText('9,948 RC',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Portfolio',exact:true}).click();await expect(page.getByRole('heading',{name:'Your positions'})).toBeVisible();await expect(page.getByRole('heading',{name:'Credit history'})).toBeVisible();
 await page.getByRole('button',{name:'Leaderboard',exact:true}).click();await expect(page.getByText('REF-11111111 (you)')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('forecasts label actual inputs separately and admin creates only fictional markets',async({page})=>{
 await setup(page);await expect(page.getByRole('heading',{name:'Explore the demo markets'})).toBeVisible({timeout:30000});await page.getByRole('button',{name:'Event forecasts',exact:true}).click();await page.getByLabel('REF-OS event',{exact:true}).selectOption(id);await page.getByLabel('Red team numbers').fill('1A, 2A');await page.getByLabel('Blue team numbers').fill('3A, 4A');await page.getByRole('button',{name:'Refresh estimate',exact:true}).click();await expect(page.getByRole('heading',{name:'Red relative-strength estimate: 63%'})).toBeVisible();await expect(page.getByText('Actual competition data',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Admin',exact:true}).click();await page.getByLabel('Market title',{exact:true}).fill('Will the demo build finish?');await page.getByLabel('Fictional scenario',{exact:true}).fill('A fictional workshop completes practice robotics builds.');await page.getByLabel('Objective settlement rules',{exact:true}).fill('Yes if the fictional scenario records the completed build. Otherwise No; missing evidence is Void.');await page.getByLabel('Close time (your local time)').fill('2027-01-01T12:00');await page.getByRole('button',{name:'Create fictional market',exact:true}).click();await expect(page.getByRole('status')).toContainText('Fictional demo market created');
 await page.getByRole('button',{name:'Fair play',exact:true}).click();await expect(page.getByRole('heading',{name:'Credits are for practice. Nothing is redeemable.'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('standalone REF blocks signed-out and nondeveloper sessions',async({page})=>{
 await setup(page,{signedIn:false});await expect(page.getByRole('link',{name:'REF-OS Developer login',exact:true})).toBeVisible({timeout:30000});await expect(page.getByRole('button',{name:'Review order'})).toHaveCount(0);
 await setup(page,{signedIn:true,developer:false});await expect(page.getByRole('alert').filter({hasText:'Developer access required for REF.'})).toBeVisible();await expect(page.getByRole('button',{name:'Review order'})).toHaveCount(0);
});

test('changing a contract while a quote loads does not enable the old order',async({page})=>{
 const context=await setup(page,{delayedQuote:true});await expect(page.getByRole('heading',{name:'Explore the demo markets'})).toBeVisible({timeout:30000});await page.getByRole('button',{name:'Review order',exact:true}).click();await page.getByRole('button',{name:'No',exact:true}).click();context.releaseQuote();await expect(page.getByRole('button',{name:'Review order',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Confirm virtual trade',exact:true})).toHaveCount(0);expect(context.traded()).toBe(0);
});
