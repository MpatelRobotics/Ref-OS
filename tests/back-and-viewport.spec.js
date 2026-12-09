import {test,expect} from '@playwright/test';
async function mount(page){
 await page.route('**/back-test',route=>route.fulfill({contentType:'text/html',body:`<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><div id="root"></div><script type="module">
 import '/src/index.css';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;
 const React=(await import('/node_modules/.vite/deps/react.js')).default,DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;
 const {default:useBackDismiss}=await import('/src/useBackDismiss.js');const {resetViewport}=await import('/src/resetViewport.js');window.resetViewport=resetViewport;
 function App(){const [menu,setMenu]=React.useState(false),[form,setForm]=React.useState(false),[text,setText]=React.useState('');
 useBackDismiss(menu,()=>setMenu(false));useBackDismiss(form,()=>{if(text&&!confirm('Discard unsaved note?'))return false;setForm(false);return true;});
 React.useEffect(()=>{if(menu)resetViewport();},[menu]);
 return React.createElement(React.Fragment,null,React.createElement('h1',null,'Match Q9'),React.createElement('button',{onClick:()=>setMenu(true)},'Settings'),React.createElement('button',{onClick:()=>setForm(true)},'Log violation'),
 menu&&React.createElement('div',{role:'menu'},React.createElement('button',{onClick:()=>setMenu(false)},'Close menu')),
 form&&React.createElement('div',{role:'dialog'},React.createElement('input',{'aria-label':'Note',value:text,onChange:e=>setText(e.target.value),className:'text-xs'}),React.createElement('button',{onClick:()=>{resetViewport();setForm(false);}},'Save')));}
 DOM.createRoot(document.getElementById('root')).render(React.createElement(React.StrictMode,null,React.createElement(App)));
 </script>`}));
 await page.goto('/back-test',{waitUntil:'domcontentloaded'});
}

test('browser Back and native Android Back close overlays without leaving the match',async({page})=>{
 await mount(page);await page.getByRole('button',{name:'Settings',exact:true}).click();await expect(page.getByRole('menu')).toBeVisible();
 await page.goBack();await expect(page.getByRole('menu')).toHaveCount(0);await expect(page.getByRole('heading',{name:'Match Q9'})).toBeVisible();
 await page.getByRole('button',{name:'Log violation'}).click();await page.getByRole('textbox',{name:'Note'}).fill('Keep this draft');
 page.once('dialog',dialog=>dialog.dismiss());
 expect(await page.evaluate(()=>!window.dispatchEvent(new Event('refos:android-back',{cancelable:true})))).toBe(true);
 await expect(page.getByRole('textbox',{name:'Note'})).toHaveValue('Keep this draft');
 page.once('dialog',dialog=>dialog.accept());await page.evaluate(()=>window.dispatchEvent(new Event('refos:android-back',{cancelable:true})));
 await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.getByRole('heading',{name:'Match Q9'})).toBeVisible();
 await page.getByRole('button',{name:'Settings',exact:true}).click();
 await page.getByRole('button',{name:'Close menu',exact:true}).click();
 await expect(page.getByRole('menu')).toHaveCount(0);await expect(page).toHaveURL(/back-test$/);
});

test('view reset blurs form input and restores zoom permissions after requesting normal scale',async({page})=>{
 await mount(page);await page.getByRole('button',{name:'Log violation'}).click();
 await page.getByRole('textbox',{name:'Note'}).focus();
 const original=await page.locator('meta[name=viewport]').getAttribute('content');
 await page.evaluate(()=>{
  const match=window.matchMedia.bind(window);window.matchMedia=query=>query==='(pointer: coarse)'?{matches:true}:match(query);
  Object.defineProperty(window,'visualViewport',{configurable:true,value:{scale:2}});window.resetViewport();
 });
 await expect(page.getByRole('textbox',{name:'Note'})).not.toBeFocused();
 await expect(page.locator('meta[name=viewport]')).toHaveAttribute('content',original);
 await page.getByRole('button',{name:'Save',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);
});
