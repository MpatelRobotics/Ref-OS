import {test,expect} from '@playwright/test';
async function mount(page,admin=false){
 await page.route('**/skills-queue-test',r=>r.fulfill({contentType:'text/html',body:`<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module">import '/src/index.css';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;const React=(await import('/node_modules/.vite/deps/react.js')).default,DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default,View=(await import('/src/components/SkillsQueue.jsx')).default;window.calls=[];let activity=[];let automatic=false;let intervalSeconds=8;window.setRemoteInterval=seconds=>{intervalSeconds=seconds;};let closingNotice=null;let fields=[{field_key:'skills 1',field_name:'Skills 1',status:'closed',can_join:true,mine:false,version:0,heartbeat:new Date().toISOString()}];window.makeNumberedFields=()=>{fields=['10','3','1','2'].map((name,i)=>({field_key:name,field_name:name,status:i<2?'available':'busy',version:1,available_since:new Date().toISOString()}));};window.makeSeveralReady=()=>{fields=['Skills 1','Skills 2','Skills 3'].map((name,i)=>({field_key:name.toLowerCase(),field_name:name,status:i===2?'busy':'available',version:1,available_since:new Date(Date.now()-(2-i)*10000).toISOString(),heartbeat:new Date().toISOString()}));};window.makeReady=()=>{fields=[{field_key:'remote',field_name:'Skills 2',mine:false,referee:'Ref Two',status:'available',version:1,heartbeat:new Date().toISOString(),available_since:new Date().toISOString()}];};const serverTick=()=>{if(!automatic)return;const last=activity.find(a=>a.action==='sent');if(last&&Date.now()-Date.parse(last.created_at)<intervalSeconds*1000)return;const f=fields.filter(f=>f.status==='available').sort((a,b)=>Date.parse(a.available_since)-Date.parse(b.available_since))[0];if(!f)return;fields=fields.map(x=>x.field_key===f.field_key?{...x,status:'busy',version:x.version+1}:x);activity.unshift({id:activity.length+1,field_name:f.field_name,action:'sent',created_at:new Date().toISOString(),submitted_by:'Private Staff Name'});window.calls.push({a:'server_call',field:f.field_name});};setInterval(serverTick,1000);const service={setInterval:async(e,seconds)=>{intervalSeconds=seconds;},setClosing:async(e,closesAt,timeZone)=>{closingNotice=closesAt?{closesAt,timeZone}:null;},setAutomatic:async(e,enabled)=>{automatic=enabled;serverTick();},configure:async(e,f,n,ref)=>{window.calls.push({a:'configure',ref,field:f.field_name});fields=[...fields.filter(x=>x.field_name!==f.field_name),{...f,field_key:f.field_name.toLowerCase(),status:'closed',can_join:!ref,assigned_user_id:ref,assigned_referee:ref?'Ref One':'',version:0,heartbeat:new Date().toISOString()}];},load:async()=>{if(window.failQueue)throw Error('Queue offline');return {serverTime:new Date().toISOString(),fields:window.displayRestricted?[]:fields.map(f=>({...f})),activity:window.displayRestricted?[]:activity.map(a=>({...a})),lastCall:activity.find(a=>a.action==='sent')||null,nextCallAt:automatic&&fields.some(f=>f.status==='available')?new Date((Date.parse(activity.find(a=>a.action==='sent')?.created_at)||Date.now())+intervalSeconds*1000).toISOString():null,closingNotice,automaticCalling:automatic,automaticIntervalSeconds:intervalSeconds};},update:async(e,f,a,n,t)=>{window.calls.push({a,t,field:f.field_name});activity.unshift({id:activity.length+1,field_name:f.field_name,action:a==='auto_sent'?'sent':a,created_at:new Date().toISOString(),submitted_by:'Private Staff Name'});if(a==='remove'){fields=fields.filter(x=>x.field_key!==f.field_key);return;}if(a==='claim')fields=[{field_key:'skills 1',field_name:f.field_name,mine:true,referee:n,status:'busy',version:1,heartbeat:new Date().toISOString()}];else if(a!=='heartbeat'){fields=fields.map(x=>x.field_key!==f.field_key?x:({...x,status:['sent','auto_sent'].includes(a)?'busy':a==='available'?'available':a==='not_sent'?x.status:'busy',team:['sent','auto_sent'].includes(a)?t:'',version:x.version+1,available_since:new Date().toISOString()}));}}};const root=DOM.createRoot(document.getElementById('root'));window.unmountQueue=()=>root.unmount();root.render(React.createElement(View,{eventTimezone:'UTC',eventId:'test',eventName:'Test event',meName:'Ref One',canManage:${admin},members:[{user_id:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',name:'Ref One',role:'ref'}],service}));</script>`}));await page.goto('/skills-queue-test');await expect(page.getByRole('heading',{name:'Skills Queue',exact:true})).toBeVisible({timeout:8000});
}
test('field toggle marks available and manager acknowledgment returns it to busy without joining',async({page})=>{
 await mount(page);await expect(page.getByRole('button',{name:'Join field',exact:true})).toHaveCount(0);
 const toggle=page.getByRole('switch',{name:'Available · Skills 1',exact:true});await toggle.click();await expect(toggle).toBeChecked();await expect(toggle).toBeDisabled();await expect(toggle).toBeEnabled({timeout:5000});
 await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByRole('button',{name:'Not sent · keep available',exact:true}).click();await expect(page.getByRole('list',{name:'Available skills fields'}).getByRole('listitem')).toHaveCount(1);
 await expect(page.getByLabel('Team number',{exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Call to this field',exact:true}).click();
 await expect(page.getByText('Waiting for a field to be ready.')).toBeVisible();
 await page.getByRole('tab',{name:'Field controls',exact:true}).click();await expect(toggle).not.toBeChecked();await toggle.click();await expect(toggle).toBeChecked();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('available fields remain ready until acknowledged, ordered by waiting time',async({page})=>{
 await page.goto('/');const result=await page.evaluate(async()=>{const {readySkillsFields}=await import('/src/skillsQueue.js');const now=Date.now();return readySkillsFields([{field_name:'Stale',status:'available',heartbeat:new Date(now-100000).toISOString(),available_since:new Date(now-100000).toISOString()},{field_name:'New',status:'available',heartbeat:new Date(now).toISOString(),available_since:new Date(now-1000).toISOString()},{field_name:'Old',status:'available',heartbeat:new Date(now).toISOString(),available_since:new Date(now-5000).toISOString()},{field_name:'Sent',status:'sent',heartbeat:new Date(now).toISOString()}],now).map(f=>f.field_name);});expect(result).toEqual(['Stale','Old','New']);
});

test('manager sound plays once for a new available field and stays quiet on refresh',async({page})=>{
 await page.addInitScript(()=>{window.tones=0;window.AudioContext=class{state='running';currentTime=0;destination={};async resume(){}async close(){}createOscillator(){window.tones++;return {frequency:{},connect(){},disconnect(){},start(){},stop(){}};}createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}};});
 await mount(page);await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByRole('button',{name:'Enable sound alerts',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.tones)).toBe(2);
 await page.evaluate(()=>window.makeReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect.poll(()=>page.evaluate(()=>window.tones)).toBe(4);
 await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(page.getByText('Skills 2',{exact:true})).toHaveCount(1);expect(await page.evaluate(()=>window.tones)).toBe(4);
 await page.getByRole('button',{name:'Sound alerts on · Turn off',exact:true}).click();await page.evaluate(()=>window.makeReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();expect(await page.evaluate(()=>window.tones)).toBe(4);
});

test('admin creates a field with an optional referee assignment and can clear it',async({page})=>{
 await mount(page,true);await expect(page.getByLabel('New skills field name',{exact:true})).toBeHidden();await page.getByText('Manage skills fields',{exact:true}).click();await page.getByLabel('New skills field name',{exact:true}).fill('Skills 2');await page.getByLabel('Referee (optional)',{exact:true}).selectOption('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');await page.getByRole('button',{name:'Add field',exact:true}).click();
 await expect(page.getByText('Assigned: Ref One',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>window.calls[0])).toEqual({a:'configure',ref:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',field:'Skills 2'});
 const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Skills 2',exact:true})});
 await card.getByLabel('Assign referee · Skills 2',{exact:true}).selectOption('');await card.getByRole('button',{name:'Save assignment',exact:true}).click();await expect(card.getByText('No referee assigned',{exact:true})).toBeVisible();
});
test('referees see toggles but do not see joining or admin creation controls',async({page})=>{
 await mount(page);await expect(page.getByRole('button',{name:'Add field',exact:true})).toHaveCount(0);await expect(page.getByRole('switch',{name:'Available · Skills 1',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Join field',exact:true})).toHaveCount(0);
});

test('admin can cancel or confirm field removal; referees cannot see removal controls',async({page})=>{
 await mount(page,true);const card=page.getByRole('article').filter({has:page.getByRole('heading',{name:'Skills 1',exact:true})});
 await card.getByRole('button',{name:'Remove field',exact:true}).click();await card.getByRole('button',{name:'Cancel',exact:true}).click();await expect(card).toBeVisible();expect(await page.evaluate(()=>window.calls.filter(c=>c.a==='remove').length)).toBe(0);
 await card.getByRole('button',{name:'Remove field',exact:true}).click();await card.getByRole('button',{name:'Confirm removal',exact:true}).click();await expect(card).toHaveCount(0);expect(await page.evaluate(()=>window.calls.filter(c=>c.a==='remove').length)).toBe(1);
 await mount(page);await expect(page.getByRole('button',{name:'Remove field',exact:true})).toHaveCount(0);
});

test('manager sees every available field and can dispatch to a chosen field independently',async({page})=>{
 await mount(page);await page.evaluate(()=>window.makeSeveralReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();
 const list=page.getByRole('list',{name:'Available skills fields',exact:true});await expect(list.getByRole('listitem')).toHaveCount(2);await expect(list.getByRole('heading')).toHaveText(['Skills 1','Skills 2']);await page.screenshot({path:test.info().outputPath('skills-manager-compact.png'),fullPage:true});
 await list.getByRole('listitem',{name:'Skills 2',exact:true}).getByRole('button',{name:'Call to this field',exact:true}).click();await expect(list.getByRole('listitem')).toHaveCount(1);await expect(list.getByRole('heading')).toHaveText(['Skills 1']);
 const calls=await page.evaluate(()=>window.calls.filter(c=>c.a==='sent'));expect(calls).toHaveLength(1);expect(calls[0].field).toBe('Skills 2');
});

test('field controls and skills line have separate tab panels with keyboard navigation',async({page})=>{
 await mount(page,true);const fields=page.getByRole('tab',{name:'Field controls',exact:true}),manager=page.getByRole('tab',{name:'Manage skills line',exact:true});
 await expect(fields).toHaveAttribute('aria-selected','true');await expect(page.getByRole('switch')).toHaveCount(1);await expect(page.getByRole('heading',{name:'Next available fields',exact:true})).toHaveCount(0);
 await fields.focus();await page.keyboard.press('ArrowRight');await expect(manager).toBeFocused();await expect(manager).toHaveAttribute('aria-selected','true');await expect(page.getByRole('switch')).toHaveCount(0);await expect(page.getByRole('button',{name:'Add field',exact:true})).toHaveCount(0);await expect(page.getByRole('tabpanel')).toHaveAccessibleName('Manage skills line');
 await page.keyboard.press('ArrowLeft');await expect(fields).toBeFocused();await expect(page.getByRole('tabpanel')).toHaveAccessibleName('Field controls');await expect(page.getByRole('switch')).toHaveCount(1);
});

test('field control cards stay in natural numerical order when availability changes',async({page})=>{
 await mount(page);await page.evaluate(()=>window.makeNumberedFields());await page.getByRole('button',{name:'Refresh',exact:true}).click();
 const headings=page.getByRole('article').getByRole('heading');await expect(headings).toHaveText(['1','2','3','10']);await page.getByRole('switch',{name:'Available · 2',exact:true}).click();await expect(headings).toHaveText(['1','2','3','10']);
});

test('checkout-style call sends the next team to the oldest ready field and updates the visual display',async({page})=>{
 await page.clock.install();await mount(page);await page.evaluate(()=>window.makeSeveralReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();
 await page.getByRole('button',{name:'Call next team → Skills 1',exact:true}).click();await expect(page.getByRole('button',{name:'Call next team → Skills 2',exact:true})).toBeVisible();expect((await page.evaluate(()=>window.calls.filter(c=>c.a==='sent'))).map(c=>c.field)).toEqual(['Skills 1']);
 await page.getByRole('tab',{name:'Queue display',exact:true}).click();const display=page.getByRole('region',{name:'Skills queue display',exact:true});await expect(display).toBeVisible();await expect(display.getByText('Next team, please go to',{exact:true})).toBeVisible();await expect(display.getByText('Skills 1',{exact:true})).toHaveCount(1);await expect(display.getByText('Recently called',{exact:true})).toHaveCount(0);await page.screenshot({path:test.info().outputPath('skills-queue-display.png')});
 await expect(display.getByText('Private Staff Name',{exact:true})).toHaveCount(0);await expect(display.getByRole('switch')).toHaveCount(0);await expect(display.getByRole('button',{name:/Call next/})).toHaveCount(0);
 await page.clock.fastForward(35000);await expect(display.getByText('Please wait here',{exact:true})).toBeVisible();await expect(display.getByText('Next team, please go to',{exact:true})).toHaveCount(0);
});
test('display suppresses field directions when the connection fails',async({page})=>{
 await page.clock.install();await mount(page);await page.evaluate(()=>window.makeReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByRole('button',{name:'Call next team → Skills 2',exact:true}).click();await page.getByRole('tab',{name:'Queue display',exact:true}).click();
 await page.evaluate(()=>window.failQueue=true);await page.clock.fastForward(5000);await expect(page.getByText('Display connection lost',{exact:true})).toBeVisible();await expect(page.getByText('Next team, please go to',{exact:true})).toHaveCount(0);
});
test('manager opens a separate display window scoped to this event',async({page})=>{
 await mount(page);await page.evaluate(()=>{window.open=(url,target,features)=>{window.openedDisplay={url,target,features};};});await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByRole('button',{name:'Open display in new tab',exact:true}).click();
 const opened=await page.evaluate(()=>window.openedDisplay);const url=new URL(opened.url);expect(url.searchParams.get('event')).toBe('test');expect(url.searchParams.get('skillsDisplay')).toBe('1');expect(opened.features).toBe('noopener,noreferrer');
});

test('automatic calling sends one ready field every 8 seconds and stops immediately when disabled',async({page})=>{
 await page.clock.install();await mount(page);await page.evaluate(()=>window.makeSeveralReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByRole('switch',{name:'Automatic calling',exact:true}).click();
 await expect.poll(()=>page.evaluate(()=>window.calls.filter(c=>c.a==='server_call').length)).toBe(1);expect((await page.evaluate(()=>window.calls.find(c=>c.a==='server_call'))).field).toBe('Skills 1');
 await page.clock.fastForward(7000);expect(await page.evaluate(()=>window.calls.filter(c=>c.a==='server_call').length)).toBe(1);await page.clock.fastForward(1000);await expect.poll(()=>page.evaluate(()=>window.calls.filter(c=>c.a==='server_call').length)).toBe(2);expect((await page.evaluate(()=>window.calls.filter(c=>c.a==='server_call'))).map(c=>c.field)).toEqual(['Skills 1','Skills 2']);
 await page.getByRole('switch',{name:'Automatic calling',exact:true}).click();await page.evaluate(()=>window.makeReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.clock.fastForward(20000);expect(await page.evaluate(()=>window.calls.filter(c=>c.a==='server_call').length)).toBe(2);
});

test('server calling continues across queue tabs, hidden apps and an unmounted queue',async({page})=>{
 await page.clock.install();await mount(page);await page.evaluate(()=>window.makeSeveralReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByRole('switch',{name:'Automatic calling',exact:true}).click();await expect.poll(()=>page.evaluate(()=>window.calls.filter(c=>c.a==='server_call').length)).toBe(1);
 await page.getByRole('tab',{name:'Field controls',exact:true}).click();await page.evaluate(()=>Object.defineProperty(document,'visibilityState',{configurable:true,get:()=> 'hidden'}));await page.clock.fastForward(8000);await expect.poll(()=>page.evaluate(()=>window.calls.filter(c=>c.a==='server_call').length)).toBe(2);
 await page.evaluate(()=>{window.unmountQueue();window.makeReady();});await page.clock.fastForward(8000);expect(await page.evaluate(()=>window.calls.filter(c=>c.a==='server_call').length)).toBe(3);
});

test('display chimes once per new call, including repeat calls to the same field, and can be muted',async({page})=>{
 await page.addInitScript(()=>{window.displayTones=0;window.AudioContext=class{state='running';currentTime=0;destination={};async resume(){}async close(){}createOscillator(){window.displayTones++;return {frequency:{},connect(){},disconnect(){},start(){},stop(){}};}createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}};});
 await page.clock.install();await mount(page);await page.evaluate(()=>window.makeSeveralReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByRole('switch',{name:'Automatic calling',exact:true}).click();await page.getByRole('tab',{name:'Queue display',exact:true}).click();await page.getByRole('button',{name:'Enable sound',exact:true}).click();await expect.poll(()=>page.evaluate(()=>window.displayTones)).toBe(2);
 await page.clock.runFor(8000);await expect.poll(()=>page.evaluate(()=>window.displayTones)).toBe(4);await page.clock.runFor(5000);expect(await page.evaluate(()=>window.displayTones)).toBe(4);
 await page.evaluate(()=>window.makeReady());await page.clock.runFor(8000);await expect.poll(()=>page.evaluate(()=>window.displayTones)).toBe(6);
 await page.getByRole('button',{name:'Sound on · Mute',exact:true}).click();await page.evaluate(()=>window.makeReady());await page.clock.runFor(8000);expect(await page.evaluate(()=>window.displayTones)).toBe(6);
});

test('admin publishes and removes a closing notice, display changes at closing without stopping calls',async({page})=>{
 await page.clock.install();await mount(page,true);await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByText('Skills closing notice',{exact:true}).click();
 const closing=await page.evaluate(()=>new Date(Date.now()+120000).toISOString().slice(0,16));await page.getByLabel('Stop accepting new teams at',{exact:true}).fill(closing);await page.getByRole('button',{name:'Save closing notice',exact:true}).click();await expect(page.getByRole('complementary',{name:'Skills closing notice',exact:true})).toContainText('Skills line closes');
 await page.getByRole('tab',{name:'Queue display',exact:true}).click();await expect(page.getByRole('complementary',{name:'Skills closing notice',exact:true})).toContainText('Skills line closes');const countdown=page.getByRole('timer',{name:'Time left before the skills line closes',exact:true});const first=await countdown.innerText();await page.clock.fastForward(1000);await expect(countdown).not.toHaveText(first);await page.screenshot({path:test.info().outputPath('skills-closing-countdown.png')});await page.clock.fastForward(120000);await expect(countdown).toHaveCount(0);await expect(page.getByText('Skills line closed to new teams',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Exit display',exact:true}).click();await page.evaluate(()=>window.makeReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('button',{name:'Call next team → Skills 2',exact:true}).click();expect(await page.evaluate(()=>window.calls.filter(c=>c.a==='sent').length)).toBe(1);
 await page.getByText('Skills closing notice',{exact:true}).click();await page.getByRole('button',{name:'Remove closing notice',exact:true}).click();await expect(page.getByRole('complementary',{name:'Skills closing notice',exact:true})).toHaveCount(0);
});
test('referees can view a closing notice but cannot configure it',async({page})=>{
 await mount(page);await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await expect(page.getByLabel('Stop accepting new teams at',{exact:true})).toHaveCount(0);await expect(page.getByRole('button',{name:'Save closing notice',exact:true})).toHaveCount(0);
});

test('closing countdown stays above the waiting and field-call panels and grows below two minutes',async({page})=>{
 await page.clock.install({time:new Date('2026-12-14T20:00:00Z')});await mount(page,true);await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByText('Skills closing notice',{exact:true}).click();await page.getByLabel('Stop accepting new teams at',{exact:true}).fill('2026-12-14T20:06');await page.getByRole('button',{name:'Save closing notice',exact:true}).click();await page.getByRole('tab',{name:'Queue display',exact:true}).click();
 const timer=page.getByRole('timer',{name:'Time left before the skills line closes',exact:true});await expect(timer).not.toHaveClass(/text-red-300/);await expect(page.getByText('Please wait here',{exact:true})).toBeVisible();await page.clock.fastForward(61000);await expect(timer).toHaveClass(/text-red-300/);await expect(page.getByText('Please wait here',{exact:true})).toBeVisible();
 await page.clock.fastForward(180000);await expect(page.getByText('Please wait here',{exact:true})).toBeVisible();await expect(timer).toHaveClass(/13vw/);const banner=await page.getByRole('complementary',{name:'Skills closing notice',exact:true}).boundingBox(),waiting=await page.getByText('Please wait here',{exact:true}).boundingBox();expect(banner.y+banner.height).toBeLessThanOrEqual(waiting.y);expect(banner.width).toBeGreaterThan(page.viewportSize().width*0.8);await page.screenshot({path:test.info().outputPath('closing-takeover.png')});
 await page.getByRole('button',{name:'Exit display',exact:true}).click();await page.evaluate(()=>window.makeReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('button',{name:'Call next team → Skills 2',exact:true}).click();await page.getByRole('tab',{name:'Queue display',exact:true}).click();await expect(page.getByText('Next team, please go to',{exact:true})).toBeVisible();await expect(timer).toHaveClass(/text-red-300/);await expect(timer).toHaveClass(/13vw/);
});

test('closing countdown fills the waiting area in the final minute',async({page})=>{
 await page.clock.install({time:new Date('2026-12-14T20:00:00Z')});await mount(page,true);await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await page.getByText('Skills closing notice',{exact:true}).click();await page.getByLabel('Stop accepting new teams at',{exact:true}).fill('2026-12-14T20:02');await page.getByRole('button',{name:'Save closing notice',exact:true}).click();await page.getByRole('tab',{name:'Queue display',exact:true}).click();
 await expect(page.getByText('Please wait here',{exact:true})).toBeVisible();await page.clock.fastForward(70000);await expect(page.getByText('Please wait here',{exact:true})).toHaveCount(0);await expect(page.getByRole('timer')).toHaveText(/00:00:[0-5][0-9]/);await expect(page.getByRole('timer')).toHaveClass(/15vw/);await expect(page.getByRole('complementary',{name:'Skills closing notice',exact:true})).toHaveClass(/100dvh/);
});

test('display opens in a separate tab without leaving field controls or the current display',async({page})=>{
 await mount(page);await page.evaluate(()=>{window.open=(...args)=>{window.openedDisplay=args;};});await page.getByRole('button',{name:'Open display in new tab',exact:true}).click();let opened=await page.evaluate(()=>window.openedDisplay);expect(new URL(opened[0]).searchParams.get('event')).toBe('test');expect(new URL(opened[0]).searchParams.get('skillsDisplay')).toBe('1');expect(opened.slice(1)).toEqual(['_blank','noopener,noreferrer']);await expect(page.getByRole('switch',{name:'Available · Skills 1',exact:true})).toBeVisible();await page.getByRole('tab',{name:'Queue display',exact:true}).click();await page.getByRole('button',{name:'Open display in new tab',exact:true}).click();await expect(page.getByText('Please wait here',{exact:true})).toBeVisible();
});

test('leadership saves the shared automatic call interval while running; referees cannot edit it',async({page})=>{
 await mount(page,true);await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();
 const input=page.getByRole('spinbutton',{name:'Seconds between calls'});await expect(input).toHaveValue('8');await input.fill('20');await page.getByRole('button',{name:'Save interval',exact:true}).click();
 await page.getByRole('switch',{name:'Automatic calling',exact:true}).click();await expect(page.getByText('Auto - every 20s',{exact:true})).toBeVisible();
 await input.fill('12');await page.getByRole('button',{name:'Save interval',exact:true}).click();await expect(page.getByText('Auto - every 12s',{exact:true})).toBeVisible();await expect(page.getByRole('switch',{name:'Automatic calling',exact:true})).toBeChecked();
 await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(input).toHaveValue('12');
 await mount(page);await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();await expect(page.getByRole('spinbutton',{name:'Seconds between calls'})).toHaveCount(0);
});

test('next field countdown ticks each second and disappears when automatic calling stops or no fields are ready',async({page})=>{
 await page.clock.install();await mount(page,true);await page.evaluate(()=>window.makeSeveralReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();
 const timer=page.getByRole('timer',{name:'Time until next field call'});await expect(timer).toHaveCount(0);
 await page.getByRole('spinbutton',{name:'Seconds between calls'}).fill('20');await page.getByRole('button',{name:'Save interval',exact:true}).click();await page.getByRole('switch',{name:'Automatic calling',exact:true}).click();await expect(timer).toHaveText('Next field call in 0:20');
 await page.clock.runFor(1000);await expect(timer).toHaveText('Next field call in 0:19');await page.clock.runFor(1000);await expect(timer).toHaveText('Next field call in 0:18');
 await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(timer).toHaveText('Next field call in 0:18');
 await page.getByRole('spinbutton',{name:'Seconds between calls'}).fill('8');await page.getByRole('button',{name:'Save interval',exact:true}).click();await expect(timer).toHaveText('Next field call in 0:06');
 await page.screenshot({path:test.info().outputPath('skills-next-call-countdown.png'),fullPage:true});
 await page.getByRole('switch',{name:'Automatic calling',exact:true}).click();await expect(timer).toHaveCount(0);await page.getByRole('switch',{name:'Automatic calling',exact:true}).click();await expect(timer).toBeVisible();
 await page.clock.runFor(8000);await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(timer).toHaveCount(0);await expect(page.getByText('Waiting for a field to be ready.',{exact:true})).toBeVisible();
 await page.evaluate(()=>window.failQueue=true);await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(timer).toHaveCount(0);
});

test('restricted skills display follows the server countdown and interval changes from another device',async({page})=>{
 await page.clock.install();await mount(page,true);await page.evaluate(()=>window.makeSeveralReady());await page.getByRole('button',{name:'Refresh',exact:true}).click();await page.getByRole('tab',{name:'Manage skills line',exact:true}).click();
 await page.getByRole('spinbutton',{name:'Seconds between calls'}).fill('30');await page.getByRole('button',{name:'Save interval',exact:true}).click();await page.getByRole('switch',{name:'Automatic calling',exact:true}).click();
 await page.getByRole('tab',{name:'Queue display',exact:true}).click();await page.evaluate(()=>window.displayRestricted=true);
 const timer=page.getByRole('timer',{name:'Time until next field call'});await expect(timer).toHaveText('0:30');await page.clock.runFor(1000);await expect(timer).toHaveText('0:29');
 await page.evaluate(()=>window.setRemoteInterval(60));await page.clock.runFor(1000);await expect(timer).toHaveText('0:58');
 await page.evaluate(()=>window.setRemoteInterval(10));await page.clock.runFor(1000);await expect(timer).toHaveText('0:07');
 await page.screenshot({path:test.info().outputPath('skills-display-next-call.png'),fullPage:true});
 await page.clock.runFor(8000);await expect(timer).toHaveCount(0);await expect(page.getByText('Skills 2',{exact:true})).toBeVisible();await expect(page.getByText('Private Staff Name',{exact:true})).toHaveCount(0);
});
