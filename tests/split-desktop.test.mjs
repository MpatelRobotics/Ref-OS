import test from 'node:test';
import assert from 'node:assert/strict';
import {_electron as electron} from '@playwright/test';

test('four to six event panels isolate logins and TM connectors; focusing preserves active sync',{timeout:60000},async()=>{
 const app=await electron.launch({...(process.env.REFOS_PACKAGED_EXE?{executablePath:process.env.REFOS_PACKAGED_EXE,args:[]}:{args:['desktop/build/main.mjs']}),env:{...process.env,REFOS_DESKTOP_TEST:'1'}});
 try{
  const home=await app.firstWindow();await home.waitForLoadState('domcontentloaded');
  await app.context().route('https://www.ref-os.fyi/**',route=>route.fulfill({contentType:'text/html',body:'<h1>Event workspace fixture</h1>'}));
  await app.evaluate(()=>{
   const original=globalThis.fetch;globalThis.fetch=async(input,options)=>{
    const url=new URL(input);if(url.pathname.endsWith('/tm-api-token'))return new Response(JSON.stringify({accessToken:'test-token'}));
    if(/^tm-panel-\d+\.test$/.test(url.hostname))return new Response(JSON.stringify({event:{name:url.hostname},divisions:[{id:1,name:'Main'}],teams:[],matches:[],rankings:[],skillsRankings:[],fieldSets:[]}));
    return original(input,options);
   };
  });
  const shellOpened=app.waitForEvent('window');
  await home.getByRole('button',{name:'Open multi-event split view',exact:true}).click();
  const shell=await shellOpened;await shell.waitForLoadState('domcontentloaded');
  await shell.waitForFunction(()=>document.querySelector('#selected').options.length===4);
  assert.equal(await shell.getByLabel('Number of event panels').inputValue(),'4');
  await shell.getByLabel('Number of event panels').selectOption('6');
  await shell.waitForFunction(()=>document.querySelector('#selected').options.length===6);
  let panes=[];for(let n=0;n<100;n++){panes=app.context().pages().filter(page=>page.url().startsWith('https://www.ref-os.fyi/'));if(panes.length===6)break;await new Promise(resolve=>setTimeout(resolve,50));}
  assert.equal(panes.length,6);await Promise.all(panes.map(p=>p.waitForLoadState('domcontentloaded')));
  const connections=[];
  for(const [index,pane] of panes.entries()){
   await pane.evaluate(i=>{localStorage.setItem('event',String(i));localStorage.setItem('login',`person-${i}`);},index);
   connections.push(await pane.evaluate(i=>window.refosTmDesktop.request('snapshot',{channel:'default',address:`http://tm-panel-${i}.test`,apiKey:'test-event-key',authorization:'Bearer test-user',anonKey:'test-anon',eventId:'11111111-1111-4111-8111-111111111111',division:1,liveFields:true}),index));
  }
  for(const [index,pane] of panes.entries())assert.equal(await pane.evaluate(()=>localStorage.getItem('event')),String(index));
  assert.equal(new Set(connections.map(c=>c.connectionId)).size,6);
  await panes[5].evaluate(()=>window.refosTmDesktop.setSyncActive(true));
  await shell.getByLabel('Selected event panel').selectOption('5');await shell.getByRole('button',{name:'Focus panel',exact:true}).click();
  const views=await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(w=>w.getTitle().includes('Event Workspace')).contentView.children.map(v=>({visible:v.getVisible(),partition:v.webContents.getLastWebPreferences().partition,bounds:v.getBounds()})));
  assert.equal(views.filter(v=>v.visible).length,1);assert.equal(await app.evaluate(({BrowserWindow})=>new Set(BrowserWindow.getAllWindows().find(w=>w.getTitle().includes('Event Workspace')).contentView.children.map(v=>v.webContents.session)).size),6);
  assert.equal((await panes[5].evaluate(()=>window.refosTmDesktop.desktopStatus())).syncing,true);
  await shell.getByRole('button',{name:'Reload panel',exact:true}).click();await shell.getByRole('alert').waitFor();assert.match(await shell.getByRole('alert').textContent(),/Stop this panel/);
  await shell.getByLabel('Number of event panels').selectOption('4');await shell.waitForFunction(()=>document.querySelector('#error').textContent.includes('panels being removed'));
  assert.equal(app.context().pages().filter(p=>p.url().startsWith('https://www.ref-os.fyi/')).length,6);
  await panes[5].evaluate(()=>window.refosTmDesktop.setSyncActive(false));
  await shell.getByRole('button',{name:'Show all panels',exact:true}).click();
  await shell.getByLabel('Number of event panels').selectOption('4');await shell.waitForFunction(()=>document.querySelector('#selected').options.length===4);
  for(const [index,pane] of panes.slice(0,4).entries())assert.equal(await pane.evaluate(()=>localStorage.getItem('login')),`person-${index}`);
 }finally{await app.close();}
});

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
  const shellOpened=app.waitForEvent('window');
  await home.getByRole('button',{name:'Open multi-event split view',exact:true}).click();
  const shell=await shellOpened;await shell.waitForLoadState('domcontentloaded');
  await shell.getByLabel('Number of event panels').selectOption('2');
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
  await right.evaluate(()=>{window.authMessages=[];window.authChannel=new BroadcastChannel('supabase-auth-test');window.authChannel.onmessage=event=>window.authMessages.push(event.data);});
  await left.evaluate(()=>{localStorage.removeItem('auth-test');localStorage.removeItem('refosActiveEventId');const channel=new BroadcastChannel('supabase-auth-test');channel.postMessage('SIGNED_OUT');channel.close();});
  await right.waitForTimeout(150);
  assert.deepEqual(await right.evaluate(()=>window.authMessages),[]);
  assert.equal(await right.evaluate(()=>localStorage.getItem('auth-test')),'right-login');
  assert.equal(await right.evaluate(()=>localStorage.getItem('refosActiveEventId')),'MS');
  const separate=await app.evaluate(({BrowserWindow})=>{const win=BrowserWindow.getAllWindows().find(win=>win.getTitle().includes('Event Workspace'));const [a,b]=win.contentView.children;return a.webContents.session!==b.webContents.session;});
  assert.equal(separate,true);
  const prefs=await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(win=>win.getTitle().includes('Event Workspace')).contentView.children.map(view=>({bounds:view.getBounds(),throttling:view.webContents.getBackgroundThrottling(),prefs:view.webContents.getLastWebPreferences()})));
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
  await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows().find(win=>win.getTitle().includes('Event Workspace')).close());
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
