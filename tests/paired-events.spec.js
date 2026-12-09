import {test,expect} from '@playwright/test';
const A='11111111-1111-4111-8111-111111111111',B='22222222-2222-4222-8222-222222222222';
const pair=[{event_id:A,event_name:'HS Inspection'},{event_id:B,event_name:'MS Inspection'}];
for(const [code,role] of [['1B23','ref'],['2A23','inspection']])test(`${role} switches between paired inspection events without another login or profile`,async({page})=>{
 await page.route('https://example.supabase.co/**',route=>route.fulfill({contentType:'application/json',body:JSON.stringify(route.request().url().includes('list_paired_referee_events')?pair:[])}));
 await page.route('**/src/api.js*',async route=>{const response=await route.fetch();let body=await response.text();
 body=body.replace('export async function getMyEventAccess(eventId) {',`export async function getMyEventAccess(eventId) { return window.pairSigned?{role:${JSON.stringify(role)},developer:false,paired:eventId===${JSON.stringify(B)}}:null;`);
 body=body.replace('export async function getMyEventAccessChecked(eventId) {',`export async function getMyEventAccessChecked(eventId) { return {role:${JSON.stringify(role)},developer:false,paired:eventId===${JSON.stringify(B)},userId:'e2e-user'};`);
 body=body.replace('export async function getMyEventRole(eventId) {',`export async function getMyEventRole(eventId) {return window.pairSigned?${JSON.stringify(role)}:null;`);
 body=body.replace('const value = String(credential || "");','const value = String(credential || "");window.pairSigned=true;');
 body=body.replace('export async function addTeamPhoto(eventId, number, dataUrl, angle = "other", uploadId = "", generation = "0", photoSessionIdArg) {','export async function addTeamPhoto(eventId, number, dataUrl, angle = "other", uploadId = "", generation = "0", photoSessionIdArg) { window.pairPhotoWrites=[...(window.pairPhotoWrites||[]),{eventId,number,angle}]; return [];');

 body=body.replace('export async function listSelectableEvents() {',`export async function listSelectableEvents() {return [{id:${JSON.stringify(A)},name:'HS Inspection',branding:{}},{id:${JSON.stringify(B)},name:'MS Inspection',branding:{}}];`);
 body=body.replace('export async function getEvent(id,{strict=false}={}) {',`export async function getEvent(id,{strict=false}={}) {return {id,name:id===${JSON.stringify(A)}?'HS Inspection':'MS Inspection',quals:0,bracket:16,finalsBestOf:1};`);
 body=body.replace('export async function listTeams(eventId) {',`export async function listTeams(eventId) {return [{number:eventId===${JSON.stringify(A)}?'123A':'456B',name:'Robot',photoKeys:[]}];`);
 await route.fulfill({response,body});});
 await page.goto('/?page=events',{waitUntil:'domcontentloaded'});await page.getByRole('button',{name:'Expand all',exact:true}).click();await page.getByRole('button',{name:/HS Inspection/}).first().click();await page.getByRole('button',{name:'Staff login',exact:true}).click();for(const digit of code)await page.getByRole('button',{name:digit,exact:true}).click();
 await page.getByPlaceholder('e.g. Maharshi').fill('Inspector');await page.getByPlaceholder('Required for exports').nth(0).fill('Alex');await page.getByPlaceholder('Required for exports').nth(1).fill('Referee');await page.getByRole('button',{name:'Start logging',exact:true}).click();await page.getByRole('button',{name:'Close Quick Start'}).click();
 if(role==='ref')await page.getByRole('button',{name:'Robots',exact:true}).click();
 await expect(page.getByRole('button').filter({hasText:'123A'})).toBeVisible();
 const toggle=page.getByRole('group',{name:'Paired event switcher'});
 await toggle.getByRole('button',{name:'MS Inspection',exact:true}).click();
 await expect(page).toHaveURL(new RegExp(B));await expect(page.getByRole('button').filter({hasText:'456B'})).toBeVisible();
 await expect(page.getByRole('button').filter({hasText:'123A'})).toHaveCount(0);
 await expect(page.getByRole('textbox',{name:'Event access code',exact:true})).toHaveCount(0);
 await expect(page.getByPlaceholder('e.g. Maharshi')).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Close Quick Start'})).toHaveCount(0);
 if(role==='inspection'){
  await page.getByRole('button').filter({hasText:'456B'}).click();await page.getByRole('button',{name:'Take Front',exact:true}).click();
  await page.locator('input[type=file][capture=environment]').setInputFiles({name:'robot.png',mimeType:'image/png',buffer:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')});
  await expect.poll(()=>page.evaluate(()=>window.pairPhotoWrites)).toEqual([{eventId:B,number:'456B',angle:'front'}]);
  await page.getByRole('button',{name:'Back to Robots',exact:true}).click();
 }
 await toggle.getByRole('button',{name:'HS Inspection',exact:true}).click();await expect(page.getByRole('button').filter({hasText:'123A'})).toBeVisible();
 await expect(page.getByRole('button').filter({hasText:'456B'})).toHaveCount(0);
});

test('event settings pairs and unpairs with approval from the other event',async({page})=>{
 let linked=false;const writes=[];
 await page.route('https://example.supabase.co/**',route=>{const url=route.request().url();if(url.includes('set_paired_referee_event')){const data=route.request().postDataJSON();writes.push(data);if(data.p_partner&&data.p_admin_code!=='9B99')return route.fulfill({status:403,contentType:'application/json',body:JSON.stringify({message:'The other event admin code is required'})});linked=!!data.p_partner;return route.fulfill({contentType:'application/json',body:'null'});}return route.fulfill({contentType:'application/json',body:JSON.stringify(url.includes('list_paired_referee_events')&&linked?pair:[])});});
 await page.route('**/src/api.js*',async route=>{const response=await route.fetch();const body=(await response.text()).replace('export async function listSelectableEvents() {',`export async function listSelectableEvents() {return [{id:${JSON.stringify(A)},name:'HS Inspection'},{id:${JSON.stringify(B)},name:'MS Inspection'}];`);await route.fulfill({response,body});});
 await page.route('**/paired-settings-test',route=>route.fulfill({contentType:'text/html',body:`<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module">import '/@vite/client';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;const React=(await import('/node_modules/.vite/deps/react.js')).default;const DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;const {PairedEventSettings}=await import('/src/components/PairedEvents.jsx');DOM.createRoot(document.getElementById('root')).render(React.createElement(PairedEventSettings,{eventId:${JSON.stringify(A)}}));</script>`}));
 await page.goto('/paired-settings-test',{waitUntil:'domcontentloaded'});await page.getByLabel('Pair with event').selectOption(B);await page.getByLabel('Other event admin code').fill('9A99');await page.getByRole('button',{name:'Pair events',exact:true}).click();await expect(page.getByRole('alert')).toHaveText('The other event admin code is required');
 await page.getByLabel('Other event admin code').fill('9B99');await page.getByRole('button',{name:'Pair events',exact:true}).click();await expect(page.getByRole('status')).toContainText('Events paired');expect(writes.at(-1)).toMatchObject({p_event:A,p_partner:B});
 await page.getByRole('button',{name:'Remove pairing',exact:true}).click();await expect(page.getByRole('status')).toHaveText('Event pairing removed.');expect(writes.at(-1).p_partner).toBeNull();
});
