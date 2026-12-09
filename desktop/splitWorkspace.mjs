import {BrowserWindow,WebContentsView,ipcMain} from 'electron';
import {MAX_SPLIT_PANES,splitPaneBounds} from './splitLayout.mjs';
import {randomBytes} from 'node:crypto';
import {createConnector} from '../tm-bridge/connector.mjs';

// Each pane owns its connector, pairing secret and active state. Neither can stop
// or send requests through the other pane's TM connection.
export function createSplitWorkspace({preload,shellFile,icon,openVenue,isHosting,testMode=false}){
 let window;const panes=new Map();let disposing=false,changing=false,focused=null,initialOrigin;
 const allowed=new Set(['https://www.ref-os.fyi','https://ref-os.fyi','https://ref-os.vercel.app']);
 const home='https://www.ref-os.fyi/?page=events';
 const trusted=event=>{
  const pane=panes.get(event.sender.id);
  if(!pane||event.senderFrame!==event.sender.mainFrame)throw Error('Split view connection unavailable.');
  if(new URL(event.senderFrame.url).origin!==pane.origin)throw Error('Split view website is not trusted.');
  return pane;
 };
 const status=()=>{if(window&&!window.isDestroyed())window.webContents.send('split:status',[...panes.values()].map((p,index)=>({index,label:p.label,syncing:p.syncing,error:p.error||'',focused:focused===index,visible:focused===null||focused===index,bounds:p.view.getBounds()})));};
 const shellTrusted=event=>{if(event.sender!==window?.webContents||event.senderFrame!==event.sender.mainFrame)throw Error('Unavailable.');};
 ipcMain.handle('split:desktop:status',event=>{const p=trusted(event);return{syncing:p.syncing,hosting:isHosting()};});
 ipcMain.handle('split:desktop:venue',async event=>{trusted(event);await openVenue();return true;});
 ipcMain.handle('split:tm:active',(event,active)=>{const p=trusted(event);if(typeof active!=='boolean')throw Error('Invalid sync state.');p.syncing=active;status();});
 ipcMain.handle('split:tm:request',async(event,route,body)=>{
  const p=trusted(event);
  if(!['snapshot','activity','disconnect'].includes(route)||!body||typeof body!=='object'||JSON.stringify(body).length>20000)throw Error('Invalid TM request.');
  const response=await fetch(`http://127.0.0.1:${p.port}/${route}`,{method:'POST',headers:{Origin:p.origin,'Content-Type':'application/json','x-refos-pairing':p.secret},body:JSON.stringify(body),signal:AbortSignal.timeout(route==='snapshot'?45000:5000)});
  const result=await response.json();if(!response.ok)throw Error(result.error||'TM connection failed.');return result;
 });
 ipcMain.handle('split:shell:venue',async event=>{if(event.sender!==window?.webContents||event.senderFrame!==event.sender.mainFrame)throw Error('Unavailable.');await openVenue();return true;});
 ipcMain.handle('split:shell:reload',async(event,index)=>{
  shellTrusted(event);if(!Number.isInteger(index)||index<0||index>=panes.size)throw Error('Unavailable.');
  const pane=[...panes.values()][index];if(!pane)throw Error('Panel unavailable.');
  if(pane.syncing)throw Error('Stop this panel’s TM sync before reloading it. The other panel can keep syncing.');
  pane.error='';status();await pane.view.webContents.loadURL(pane.view.webContents.getURL()||pane.origin+'/?page=events');
 });
 const stop=async p=>{p.syncing=false;await new Promise(resolve=>{p.server.close(resolve);p.server.closeAllConnections();});};
 const layout=()=>{
  if(!window||window.isDestroyed())return;
  const [width,height]=window.getContentSize();
  const bounds=splitPaneBounds(width,height,panes.size,focused);
  [...panes.values()].forEach((p,index)=>{const {visible,...rect}=bounds[index];p.view.setVisible(visible);p.view.setBounds(rect);});
  status();
 };
 const addPane=async(url,index)=>{
  const origin=new URL(url).origin,secret=randomBytes(32).toString('hex');
  const server=createConnector({origin,pairingCode:secret});
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  try{
   // Keep the original left/right profiles; every additional pane gets its own profile.
   const key=index===0?'left':index===1?'right':`pane-${index+1}`;
   const partition=`${testMode?'':'persist:'}refos-split-${key}`;
   const view=new WebContentsView({webPreferences:{preload,partition,additionalArguments:['--refos-split-pane'],nodeIntegration:false,contextIsolation:true,sandbox:true,backgroundThrottling:false}});
   const pane={view,origin,secret,server,port:server.address().port,syncing:false,label:`Event ${index+1}`};
   panes.set(view.webContents.id,pane);window.contentView.addChildView(view);
   view.webContents.setWindowOpenHandler(()=>({action:'deny'}));
   for(const name of ['will-navigate','will-redirect'])view.webContents.on(name,(event,target)=>{if(new URL(target).origin!==origin)event.preventDefault();});
   view.webContents.session.setPermissionRequestHandler((_contents,_permission,callback)=>callback(false));
   view.webContents.on('did-finish-load',()=>{pane.error='';status();});
   view.webContents.on('did-fail-load',(_event,code,description,_url,main)=>{if(main){pane.error=`${code}: ${description}`;status();}});
   void view.webContents.loadURL(url).catch(()=>{});
   return pane;
  }catch(error){await new Promise(resolve=>server.close(resolve));throw error;}
 };
 ipcMain.handle('split:shell:count',async(event,count)=>{
  shellTrusted(event);
  if(changing||disposing)throw Error('Please wait for the current layout change.');
  if(!Number.isInteger(count)||count<2||count>MAX_SPLIT_PANES)throw Error(`Choose 2 to ${MAX_SPLIT_PANES} event panels.`);
  const previous=panes.size;
  const removed=[...panes.values()].slice(count);
  if(removed.some(p=>p.syncing))throw Error('Stop TM sync in the panels being removed first. Other panels can keep syncing.');
  changing=true;
  try{
   for(let index=previous;index<count;index++)await addPane(initialOrigin+'/?page=events',index);
   for(const p of removed){await stop(p);panes.delete(p.view.webContents.id);window.contentView.removeChildView(p.view);if(!p.view.webContents.isDestroyed())p.view.webContents.close();}
   if(focused!==null&&focused>=count)focused=null;
   layout();return true;
  }catch(error){
   for(const p of [...panes.values()].slice(previous)){await stop(p);panes.delete(p.view.webContents.id);window.contentView.removeChildView(p.view);p.view.webContents.close();}
   layout();throw error;
  }finally{changing=false;}
 });
 ipcMain.handle('split:shell:focus',(event,index)=>{
  shellTrusted(event);if(index!==null&&(!Number.isInteger(index)||index<0||index>=panes.size))throw Error('Panel unavailable.');
  focused=index;layout();return true;
 });
 const dispose=async()=>{
  disposing=true;
  await Promise.all([...panes.values()].map(async p=>{await stop(p);if(!p.view.webContents.isDestroyed())p.view.webContents.close();}));
  panes.clear();if(window&&!window.isDestroyed())window.destroy();window=null;disposing=false;
 };
 return{
  isSyncing:()=>[...panes.values()].some(p=>p.syncing),
  owns:event=>{try{return !!trusted(event);}catch{return false;}},
  dispose,
  async open(leftUrl=home){
   if(window&&!window.isDestroyed()){window.show();window.focus();return true;}
   focused=null;
   const initial=new URL(leftUrl);if(!allowed.has(initial.origin))throw Error('Open an official Ref-OS website first.');
   window=new BrowserWindow({width:1500,height:920,minWidth:940,minHeight:600,show:!testMode,title:'Ref-OS Connect — Event Workspace',icon,webPreferences:{preload,additionalArguments:['--refos-split-shell'],nodeIntegration:false,contextIsolation:true,sandbox:true}});
   window.setMenuBarVisibility(false);window.webContents.setWindowOpenHandler(()=>({action:'deny'}));
   window.webContents.on('will-navigate',event=>event.preventDefault());
   await window.loadFile(shellFile);
   try{
    initialOrigin=initial.origin;
    for(let index=0;index<4;index++)await addPane(index===0?initial.href:initial.origin+'/?page=events',index);
    layout();status();window.on('resize',layout);
    window.on('close',event=>{
     if(disposing)return;
     if([...panes.values()].some(p=>p.syncing)||isHosting()){event.preventDefault();window.hide();}
     else{event.preventDefault();void dispose();}
    });
    return true;
   }catch(error){await dispose();throw error;}
  }
 };
}
