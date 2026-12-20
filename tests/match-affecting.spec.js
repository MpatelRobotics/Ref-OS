import {test,expect} from '@playwright/test';
test('SG10 calculator supports independent interactions, temporary scores and clearing',async({page})=>{
 await page.route('**/calculator-test',route=>route.fulfill({contentType:'text/html',body:`<meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module">
 import '/@vite/client';import '/src/index.css';import R from '/@react-refresh';R.injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>(t)=>t;window.__vite_plugin_react_preamble_installed__=true;
 const React=(await import('/node_modules/.vite/deps/react.js')).default,DOM=(await import('/node_modules/.vite/deps/react-dom_client.js')).default;
 const Calculator=(await import('/src/components/MatchAffectingCalculator.jsx')).default;
 DOM.createRoot(document.getElementById('root')).render(React.createElement(Calculator,{match:{id:'q1',red:['1A','2A'],blue:['3A','4A'],redScore:999,blueScore:999}}));</script>`}));
 await page.goto('/calculator-test');await page.getByText('Match affecting calculator · SG10',{exact:true}).click();
 await expect(page.getByLabel('Red unsaved score')).toHaveValue('');
 await page.getByLabel('Red unsaved score').fill('100');await page.getByLabel('Blue unsaved score').fill('60');
 await page.getByLabel('1A pins interaction 1',{exact:true}).fill('2');await page.getByRole('button',{name:'+ Interaction · 1A',exact:true}).click();await page.getByLabel('1A pins interaction 2',{exact:true}).fill('2');
 await expect(page.getByRole('status')).toContainText('Red: Match affecting');await expect(page.getByRole('status')).toContainText('Red 40');
 await page.getByLabel('3A pins interaction 1',{exact:true}).fill('1');await expect(page.getByRole('status')).toContainText('Red: Not match affecting');
 await page.getByRole('button',{name:'Remove 1A interaction 2',exact:true}).click();await expect(page.getByLabel('1A pins interaction 2',{exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Clear calculator',exact:true}).click();await expect(page.getByLabel('Red unsaved score')).toHaveValue('');await expect(page.getByRole('status')).toContainText('Enter both scores');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
