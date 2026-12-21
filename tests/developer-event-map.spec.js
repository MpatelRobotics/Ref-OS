import {test,expect} from '@playwright/test';
test.setTimeout(60000);
test.use({actionTimeout:20000});
async function mount(page,access=true){
 page.on('pageerror',e=>{throw e;});
 await page.route('https://tile.openstreetmap.org/**',route=>route.abort());
 await page.route('**/developer-map-test',route=>route.fulfill({contentType:'text/html',body:`<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module">
 import '/@vite/client';import '/src/index.css';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;
 const React=(await import('/node_modules/.vite/deps/react.js')).default,DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;
 const Map=(await import('/src/components/DeveloperEventMap.jsx')).default;
 window.reads=0;window.opened='';
 const events=[{id:'hs',name:'Demo High School',vexEventCode:'RE-V5RC-26-12345',eventStart:'2027-04-23',competitionProgram:'v5'},{id:'ms',name:'Demo Middle School',vexEventCode:'RE-V5RC-26-12345',competitionProgram:'v5'},{id:'custom',name:'Custom IQ event',competitionProgram:'iq'},{id:'old',name:'Archived event',archivedAt:'2026-01-01',competitionProgram:'v5'}];
 const service={hasDeveloperSession:async()=>${JSON.stringify(access)},loadDeveloperEventMapLocations:async()=>{window.reads++;return [{code:'RE-V5RC-26-12345',latitude:40,longitude:-74,location:'Demo convention center',start:'2027-04-23',end:'2027-04-24'}];}};
 DOM.createRoot(document.getElementById('root')).render(React.createElement(Map,{events,service,onOpen:id=>window.opened=id}));</script>`}));await page.goto('/developer-map-test');await page.getByRole('heading',{name:'Event globe',exact:true}).waitFor({timeout:30000});
}
test('developer globe searches, groups venues, opens events and switches maps',async({page})=>{
 await mount(page);await expect(page.getByRole('status')).toContainText('2 mapped / 3 events');
 await expect(page.getByRole('img',{name:/Interactive globe/})).toBeVisible();
 await expect(page.getByRole('status')).toContainText('2 mapped');
 await page.getByRole('button',{name:'Globe zoom in'}).click();await page.getByRole('button',{name:'East',exact:true}).click();
 await page.getByRole('button',{name:/Demo Middle School/}).click();await expect(page.getByRole('article',{name:'Selected map event'})).toContainText('Demo convention center');
 await page.getByRole('button',{name:'Open event',exact:true}).click();expect(await page.evaluate(()=>window.opened)).toBe('ms');
 await page.getByLabel('Find an event').fill('Custom');await expect(page.getByRole('status')).toContainText('0 mapped / 1 events');await expect(page.getByText(/1 events have no verified/)).toBeVisible();
 await page.getByLabel('Find an event').fill('');await page.getByLabel('Program',{exact:true}).selectOption('iq');await expect(page.getByRole('button',{name:/Demo High School/})).toHaveCount(0);
 await page.getByLabel('Program',{exact:true}).selectOption('all');await page.getByRole('button',{name:'Street map',exact:true}).click();await expect(page.getByLabel('Street map of REF-OS events')).toBeVisible();await expect(page.locator('.refos-event-marker')).toHaveCount(1);
 await page.getByLabel('Event filter').selectOption('archived');await expect(page.getByRole('button',{name:/Archived event/})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
test('nondeveloper cannot load locations or map tiles',async({page})=>{
 await mount(page,false);await expect(page.getByRole('alert')).toContainText('Full Developer access required');await expect(page.getByRole('img',{name:/Interactive globe/})).toHaveCount(0);expect(await page.evaluate(()=>window.reads)).toBe(0);
});
