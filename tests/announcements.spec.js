import { test, expect } from '@playwright/test';

async function harness(page) {
  await page.route('**/announcement-test', route => route.fulfill({ contentType:'text/html', body:`<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module">
  import '/@vite/client';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;
  const React=(await import('/node_modules/.vite/deps/react.js')).default;const DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;
  const {default:Composer}=await import('/src/components/modals/AnnouncementModal.jsx');const {default:Inbox}=await import('/src/components/AnnouncementInbox.jsx');
  const {readAnnouncement,announcementForDevice,announcementPayload}=await import('/src/announcements.js');
  function App(){const [compose,setCompose]=React.useState(false);const [entries,setEntries]=React.useState([]);const [read,setRead]=React.useState([]);
  return React.createElement(React.Fragment,null,React.createElement('h1',null,'Match Q9'),React.createElement('button',{onClick:()=>setCompose(true)},'Compose'),
  compose&&React.createElement(Composer,{devices:[{id:'device-alex',name:'Alex'},{id:'device-sam',name:'Sam'}],onClose:()=>setCompose(false),onSend:async value=>{if(window.failSend)throw Error('Connection lost');const entry={id:String(entries.length+1),note:announcementPayload(value),by:'Admin',createdAt:Date.now()};window.sent=value;window.receivesSam=announcementForDevice(entry,'device-sam');setEntries([entry,...entries]);}}),
  React.createElement(Inbox,{entries:entries.filter(e=>announcementForDevice(e,'device-alex')).map(readAnnouncement),eventName:'Test event',isRead:id=>read.includes(id),onDismiss:id=>setRead([...read,id])}));}
  DOM.createRoot(document.getElementById('root')).render(React.createElement(App));</script>` }));
  await page.goto('/announcement-test',{waitUntil:'domcontentloaded'});
}

test('targeted urgent announcements open and dismiss without leaving the match', async ({page}) => {
  await harness(page); await page.getByRole('button',{name:'Compose',exact:true}).click();
  await page.getByRole('radio',{name:'Specific devices',exact:true}).check();
  await page.getByLabel('Announcement',{exact:true}).fill('Check the starting configuration.');
  await expect(page.getByRole('button',{name:'Send to 0 devices'})).toBeDisabled();
  await page.getByRole('checkbox',{name:/Alex/}).check(); await page.getByRole('button',{name:'Mark urgent'}).click();
  await page.getByRole('button',{name:'Send to 1 devices'}).click();
  await expect.poll(()=>page.evaluate(()=>window.receivesSam)).toBe(false);
  await page.getByRole('button',{name:/Urgent announcement/}).click();
  await expect(page.getByRole('dialog',{name:'Announcements',exact:true})).toContainText('Check the starting configuration.');
  await page.getByRole('button',{name:'Dismiss',exact:true}).click(); await expect(page.getByText('Dismissed',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Close',exact:true}).click(); await expect(page.getByRole('heading',{name:'Match Q9'})).toBeVisible();
  await page.getByRole('button',{name:/Announcements/}).click(); await expect(page.getByText('Dismissed',{exact:true})).toBeVisible();
});

test('broadcast validates length and keeps a failed send available to retry',async({page})=>{
  await harness(page); await page.getByRole('button',{name:'Compose',exact:true}).click();
  await page.getByLabel('Announcement',{exact:true}).fill('x'.repeat(510));await expect(page.getByLabel('Announcement',{exact:true})).toHaveValue('x'.repeat(500));
  await page.evaluate(()=>window.failSend=true);await page.getByRole('button',{name:'Send to everyone'}).click();await expect(page.getByRole('alert')).toHaveText('Connection lost');
  await page.evaluate(()=>window.failSend=false);await page.getByRole('button',{name:'Send to everyone'}).click();await expect.poll(()=>page.evaluate(()=>window.receivesSam)).toBe(true);
});

test('event workspace shows the inbox and persists device dismissal',async({page})=>{
  await page.route('**/src/api.js*',async route=>{
    const response=await route.fetch();let body=await response.text();
    body=body.replace('export async function listFieldLog(eventId) {',`export async function listFieldLog(eventId) { return [{id:'announcement-fixture',kind:'announcement',note:'Check field 1 before starting.',by:'Admin',createdAt:Date.now()}];`);
    await route.fulfill({response,body});
  });
  await page.goto('/?page=events',{waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Expand all',exact:true}).click();await page.getByRole('button',{name:/Highlander Summit/}).first().click();await page.getByRole('button',{name:'Staff login',exact:true}).click();
  for(const key of '1B23')await page.getByRole('button',{name:key,exact:true}).click();
  await page.getByPlaceholder('e.g. Maharshi').fill('Alex');await page.getByPlaceholder('Required for exports').nth(0).fill('Alex');await page.getByPlaceholder('Required for exports').nth(1).fill('Referee');await page.getByRole('button',{name:'Start logging',exact:true}).click();await page.getByRole('button',{name:'Close Quick Start'}).click();
  await page.getByRole('button',{name:/Announcements.*unread/}).click();await expect(page.getByRole('dialog',{name:'Announcements',exact:true})).toContainText('Check field 1 before starting.');
  await page.getByRole('button',{name:'Dismiss',exact:true}).click();await page.getByRole('button',{name:'Close',exact:true}).click();
  await expect(page.getByRole('button',{name:/Announcements/})).not.toContainText('unread');
  expect(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('refosAnnouncementAck:')&&k.endsWith(':announcement-fixture')).map(k=>localStorage.getItem(k)))).toEqual(['1']);
});
