import {test,expect} from '@playwright/test';
test('older linked events fill missing dates without replacing saved event details',async({page})=>{
 await page.route('**/event-dates-test',route=>route.fulfill({contentType:'text/html',body:`<div id="root"></div><script type="module">
 import '/@vite/client';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;
 const React=(await import('/node_modules/.vite/deps/react.js')).default,DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default,Auto=(await import('/src/components/AutoEventDates.jsx')).default;
 window.lookups=0;window.writes=[];window.stored={value:{code:'VE-V5-27-12345',division:2,name:'Keep name'}};
 const api={lookupVexEvent:async code=>{window.lookups++;return {code,start:'2026-12-05',end:'2026-12-06',name:'Other'};},getEventSetting:async()=>window.stored,upsertEventSetting:async(id,key,value)=>{window.writes.push(value);return window.stored={key,value};}};
 function Harness(){const[details,setDetails]=React.useState(window.stored.value);return React.createElement(React.Fragment,null,React.createElement(Auto,{api,eventId:'event',details,enabled:true,onSaved:row=>setDetails(row.value)}),React.createElement('p',{role:'status'},details.start||'Not set'));}
 DOM.createRoot(document.getElementById('root')).render(React.createElement(Harness));
 </script>`}));
 await page.goto('/event-dates-test');await expect(page.getByRole('status')).toHaveText('2026-12-05');
 expect(await page.evaluate(()=>window.lookups)).toBe(1);
 expect(await page.evaluate(()=>window.writes)).toEqual([{code:'VE-V5-27-12345',division:2,name:'Keep name',start:'2026-12-05',end:'2026-12-06'}]);
});
