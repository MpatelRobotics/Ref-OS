import {test,expect} from '@playwright/test';
async function mount(page,permanent=false){
 await page.route('**/directory-test',r=>r.fulfill({contentType:'text/html',body:`<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module">
 import '/@vite/client';import '/src/index.css';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;
 const React=(await import('/node_modules/.vite/deps/react.js')).default,DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default,View=(await import('/src/components/EventContactDirectory.jsx')).default;
 const {buildContactDirectory,saveContactDirectory,withPermanentRefosContact}=await import('/src/contactDirectory.js');
 const profiles=[{userId:'one',fullName:'Maharshi Patel',nickname:'Maharshi',role:'Admin'},{userId:'two',fullName:'Other Person',nickname:'Other',role:'Referee'}];
 function Harness(){const[saved,setSaved]=React.useState(()=>JSON.parse(localStorage.getItem('directoryFixture')||'null'));return React.createElement(View,{contacts:${permanent?"withPermanentRefosContact(buildContactDirectory(saved,profiles))":"buildContactDirectory(saved,profiles)"},canEdit:true,onClose:()=>{},onSave:async(contacts,options)=>{if(window.failSave)throw Error('Connection unavailable');const next=saveContactDirectory(saved,contacts,options.removedVolunteerIds);localStorage.setItem('directoryFixture',JSON.stringify(next));setSaved(next);}});}
 DOM.createRoot(document.getElementById('root')).render(React.createElement(Harness));
 </script>`}));await page.goto('/directory-test');
}
test('deleting a volunteer directory card persists after save and reload',async({page})=>{
 await mount(page);await page.getByRole('button',{name:'Edit directory'}).click();
 await page.getByRole('button',{name:'Delete contact 1',exact:true}).click();await page.getByRole('button',{name:'Save directory'}).click();
 await expect(page.getByText('Maharshi Patel',{exact:true})).toHaveCount(0);await expect(page.getByText('Other Person',{exact:true})).toBeVisible();
 await page.reload({waitUntil:'domcontentloaded'});await expect(page.getByText('Maharshi Patel',{exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Edit directory'}).click();await page.getByRole('button',{name:'Delete contact 1',exact:true}).click();await page.getByRole('button',{name:'Save directory'}).click();
 await expect(page.getByText('No event contacts have been added yet.')).toBeVisible();await page.reload({waitUntil:'domcontentloaded'});await expect(page.getByText('No event contacts have been added yet.')).toBeVisible();
});
test('failed save keeps the edited draft and permits retry',async({page})=>{
 await mount(page);await page.getByRole('button',{name:'Edit directory'}).click();await page.getByPlaceholder('Name',{exact:true}).first().fill('Updated contact');
 await page.evaluate(()=>window.failSave=true);await page.getByRole('button',{name:'Save directory'}).click();await expect(page.getByRole('alert')).toHaveText('Connection unavailable');await expect(page.getByPlaceholder('Name',{exact:true}).first()).toHaveValue('Updated contact');
 await page.evaluate(()=>window.failSave=false);await page.getByRole('button',{name:'Save directory'}).click();await expect(page.getByText('Updated contact',{exact:true})).toBeVisible();await page.reload({waitUntil:'domcontentloaded'});await expect(page.getByText('Updated contact',{exact:true})).toBeVisible();
});

test('permanent REF-OS card has contact links and cannot be removed in the directory editor',async({page})=>{
 await mount(page,true);
 await expect(page.getByRole('link',{name:'refos.app@gmail.com',exact:true})).toHaveAttribute('href','mailto:refos.app@gmail.com');
 await expect(page.getByRole('link',{name:'@refos.fyi',exact:true})).toHaveAttribute('href','https://www.instagram.com/refos.fyi/');
 await expect(page.getByRole('link',{name:'732-850-5961',exact:true})).toHaveAttribute('href','tel:732-850-5961');
 await expect(page.getByText('@mpatel_ref',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Edit directory'}).click();
 await expect(page.getByPlaceholder('Name',{exact:true})).toHaveCount(2);
 await page.getByRole('button',{name:'Save directory'}).click();
 await expect(page.getByText('REF-OS',{exact:true})).toBeVisible();
 await page.reload({waitUntil:'domcontentloaded'});
 await expect(page.getByText('REF-OS',{exact:true})).toBeVisible();
});
