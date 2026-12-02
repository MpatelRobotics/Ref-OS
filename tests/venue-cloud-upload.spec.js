import {test,expect} from '@playwright/test';
for(const conflict of [false,true])test(`admin venue upload reports ${conflict?'conflicts':'success'} without switching modes`,async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('refosSyncConfig',JSON.stringify({mode:'venue',serverUrl:'http://localhost:8080'})));
 await page.route(/\/src\/sync\/venueSync(?:\.js)?(?:\?.*)?$/,route=>route.fulfill({contentType:'application/javascript',body:`
 export const getStatus=()=>({connected:true,pending:0,rejected:0});
 export const onStatus=fn=>{fn(getStatus());return()=>{}};
 export const uploadToCloud=async(id,progress)=>{progress(1,1);return {uploaded:${conflict?0:1},unchanged:0,skipped:0,issues:${conflict?JSON.stringify([{kind:'violation',id:'test-record',message:'Cloud record changed.'}]):'[]'}}};
 `}));
 await page.goto('/');
 await page.evaluate(async()=>{
  const React=await import('/node_modules/.vite/deps/react.js');
  const {default:ReactDOM}=await import('/node_modules/.vite/deps/react-dom_client.js');
  const {default:Modal}=await import('/src/components/modals/SyncStatusModal.jsx');
  document.body.innerHTML='<div id="upload-test"></div>';
  ReactDOM.createRoot(document.getElementById('upload-test')).render((React.default||React).createElement(Modal,{eventId:'11111111-1111-4111-8111-111111111111',eventName:'HS Test',onClose:()=>{}}));
 });
 page.on('dialog',dialog=>dialog.accept());
 await page.getByRole('button',{name:'Upload Venue Data to Cloud',exact:true}).click();
 await expect(page.getByRole('region',{name:'Cloud upload results'})).toBeVisible();
 await expect(page.getByText(conflict?'Cloud record changed.':'Upload complete for this snapshot.',{exact:false})).toBeVisible();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('refosSyncConfig')).mode)).toBe('venue');
});
