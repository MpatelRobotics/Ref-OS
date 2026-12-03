import test from 'node:test';
import assert from 'node:assert/strict';
import {_electron as electron} from '@playwright/test';

test('two event panes isolate TM state and keep a shared venue server running',{timeout:60000},async()=>{
 const app=await electron.launch({...(process.env.REFOS_PACKAGED_EXE?{executablePath:process.env.REFOS_PACKAGED_EXE,args:[]}:{args:['desktop/build/main.mjs']}),env:{...process.env,REFOS_DESKTOP_TEST:'1'}});
 try{
  const home=await app.firstWindow();await home.waitForLoadState('domcontentloaded');
  await app.context().route('https://www.ref-os.fyi/**',route=>route.fulfill({contentType:'text/html',body:'<h1>Event setup</h1>'}));
  await app.context().route('https://untrusted.example/**',route=>route.fulfill({contentType:'text/html',body:'<h1>Untrusted</h1>'}));
  await app.evaluate(()=>{
   const original=globalThis.fetch;
   globalThis.fetch=async(input,options)=>{
    const url=new URL(input);
    if(url.pathname.endsWith('/tm-api-token'))return new Response(JSON.stringify({accessToken:'test-token'}));
    if(['tm-hs.test','tm-ms.test'].includes(url.hostname)){
     const payload={event:{name:url.hostname==='tm-hs.test'?'HS':'MS'},divisions:[{id:1,name:'Main'}],teams:[],matches:[],rankings:[],skillsRankings:[],fieldSets:[]};
     return new Response(JSON.stringify(payload));
    }
    return original(input,options);
   };
  });
  await home.getByRole('button',{name:'Open two-event split view',exact:true}).click();
  let panes=[];
  for(let n=0;n<100;n++){
   panes=app.context().pages().filter(page=>page.url().startsWith('https://www.ref-os.fyi/'));
   if(panes.length===2)break;
   await new Promise(resolve=>setTimeout(resolve,100));
  }
  assert.equal(panes.length,2);
  const [left,right]=panes;
  await Promise.all(panes.map(page=>page.waitForLoadState('domcontentloaded')));
  // Exercise the browser state the real app uses, not just native TM connector state.
  await left.evaluate(()=>{localStorage.setItem('refosActiveEventId','HS');localStorage.setItem('auth-test','left-login');document.cookie='pane=left; Secure; SameSite=Lax';});
  assert.equal(await right.evaluate(()=>localStorage.getItem('refosActiveEventId')),null);
  assert.equal(await right.evaluate(()=>document.cookie),'');
  assert.equal(await home.evaluate(()=>localStorage.getItem('refosActiveEventId')),null);
  await right.evaluate(()=>{localStorage.setItem('refosActiveEventId','MS');localStorage.setItem('auth-test','right-login');document.cookie='pane=right; Secure; SameSite=Lax';});
  assert.equal(await left.evaluate(()=>localStorage.getItem('refosActiveEventId')),'HS');
  assert.equal(await left.evaluate(()=>document.cookie),'pane=left');
  await right.evaluate(()=>{window.authMessages=[];window.authChannel=new BroadcastChannel('supabase-auth-test');window.authChannel.onmessage=event=>window.authMessages.push(event.data);});
  const readQueue=page=>page.evaluate(()=>new Promise((resolve,reject)=>{
   const open=indexedDB.open('split-outbox-test',1);open.onupgradeneeded=()=>open.result.createObjectStore('queue');
   open.onerror=()=>reject(open.error);open.onsuccess=()=>{const db=open.result;const get=db.transaction('queue').objectStore('queue').get('pending');get.onsuccess=()=>{resolve(get.result??null);db.close();};};
  }));
  await left.evaluate(()=>new Promise((resolve,reject)=>{
   const open=indexedDB.open('split-outbox-test',1);open.onupgradeneeded=()=>open.result.createObjectStore('queue');open.onerror=()=>reject(open.error);
   open.onsuccess=()=>{const db=open.result;const tx=db.transaction('queue','readwrite');tx.objectStore('queue').put('HS pending record','pending');tx.oncomplete=()=>{db.close();resolve();};};
  }));
  assert.equal(await readQueue(right),null);
  assert.equal(await readQueue(left),'HS pending record');
  await right.reload();await right.waitForLoadState('domcontentloaded');
  assert.equal(await right.evaluate(()=>localStorage.getItem('refosActiveEventId')),'MS');
  await left.evaluate(()=>{localStorage.removeItem('auth-test');localStorage.removeItem('refosActiveEventId');const channel=new BroadcastChannel('supabase-auth-test');channel.postMessage('SIGNED_OUT');channel.close();});
  await right.waitForTimeout(150);
  assert.deepEqual(await right.evaluate(()=>window.authMessages||[]),[]);
  assert.equal(await right.evaluate(()=>localStorage.getItem('auth-test')),'right-login');
  assert.equal(await right.evaluate(()=>localStorage.getItem('refosActiveEventId')),'MS');
  const separate=await app.evaluate(({BrowserWindow})=>{const win=BrowserWindow.getAllWindows().find(win=>win.getTitle().includes('Two Events'));const [a,b]=win.contentView.children;return a.webContents.session!==b.webContents.session;});
  assert.equal(separate,true);
  const prefs=await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(win=>win.getTitle().includes('Two Events')).contentView.children.map(view=>({bounds:view.getBounds(),throttling:view.webContents.getBackgroundThrottling(),prefs:view.webContents.getLastWebPreferences()})));
  assert.equal(prefs.length,2);assert.ok(prefs[1].bounds.x>prefs[0].bounds.width);
  for(const {prefs:settings,throttling} of prefs){assert.equal(settings.sandbox,true);assert.equal(settings.contextIsolation,true);assert.equal(settings.nodeIntegration,false);assert.equal(throttling,false);}
  const snapshot=(page,address)=>page.evaluate(address=>window.refosTmDesktop.request('snapshot',{channel:'default',address,apiKey:'test-event-key',authorization:'Bearer test-user',anonKey:'test-anon',eventId:'11111111-1111-4111-8111-111111111111',division:1,liveFields:true}),address);
  const [hs,ms]=await Promise.all([snapshot(left,'http://tm-hs.test'),snapshot(right,'http://tm-ms.test')]);
  assert.equal(hs.event.name,'HS');assert.equal(ms.event.name,'MS');assert.notEqual(hs.connectionId,ms.connectionId);
  await left.evaluate(id=>window.refosTmDesktop.request('disconnect',{channel:'default',connectionId:id}),hs.connectionId);
  assert.ok(await right.evaluate(id=>window.refosTmDesktop.request('activity',{channel:'default',connectionId:id}),ms.connectionId));
  assert.equal(await right.evaluate(async id=>{try{await window.refosTmDesktop.request('activity',{channel:'default',connectionId:id});return false;}catch{return true;}},hs.connectionId),true);
  await left.evaluate(()=>window.refosTmDesktop.setSyncActive(true));
  assert.equal((await left.evaluate(()=>window.refosTmDesktop.desktopStatus())).syncing,true);
  assert.equal((await right.evaluate(()=>window.refosTmDesktop.desktopStatus())).syncing,false);
  await right.evaluate(()=>window.refosTmDesktop.setSyncActive(true));
  await left.evaluate(()=>window.refosTmDesktop.setSyncActive(false));
  assert.equal((await right.evaluate(()=>window.refosTmDesktop.desktopStatus())).syncing,true);
  for(const page of panes)assert.equal(await page.evaluate(async()=>{try{await window.refosTmDesktop.request('unknown',{});return false;}catch{return true;}}),true);
  const opened=app.waitForEvent('window');await left.evaluate(()=>window.refosTmDesktop.openVenueServer());
  const venue=await opened;await venue.waitForLoadState('domcontentloaded');
  await venue.getByLabel('Server port').fill('18766');await venue.getByRole('button',{name:'Start Server',exact:true}).click();
  await venue.waitForFunction(()=>document.querySelector('#status').textContent==='Server running');
  assert.equal((await right.evaluate(()=>window.refosTmDesktop.desktopStatus())).hosting,true);
  await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(win=>win.getTitle().includes('Two Events')).close());
  assert.equal((await fetch('http://127.0.0.1:18766/api/v1/health')).status,200);
  assert.equal((await right.evaluate(()=>window.refosTmDesktop.desktopStatus())).syncing,true);
  await home.evaluate(()=>window.refosTmDesktop.openSplitScreen());
  assert.equal(app.context().pages().filter(page=>page.url().startsWith('https://www.ref-os.fyi/')).length,2);
  await left.evaluate(()=>history.replaceState(null,'','/?event=left-security-test'));
  await app.evaluate(async({webContents})=>{
   const target=webContents.getAllWebContents().find(contents=>contents.getURL().includes('left-security-test'));
   await target.loadURL('https://untrusted.example/');
  });
  assert.equal(await left.evaluate(async()=>{try{await window.refosTmDesktop.request('activity',{});return false;}catch{return true;}}),true);
  assert.equal((await right.evaluate(()=>window.refosTmDesktop.desktopStatus())).syncing,true);
  await venue.getByRole('button',{name:'Stop Server',exact:true}).click();
  await venue.waitForFunction(()=>document.querySelector('#status').textContent==='Server stopped');
 }finally{await app.close();}
});
