const { contextBridge, ipcRenderer } = require('electron');
if(process.argv.includes('--refos-split-shell')){
 contextBridge.exposeInMainWorld('refosSplit',Object.freeze({
  openVenueServer:()=>ipcRenderer.invoke('split:shell:venue'),
  reloadPane:index=>ipcRenderer.invoke('split:shell:reload',index),
  setPaneCount:count=>ipcRenderer.invoke('split:shell:count',count),
  focusPane:index=>ipcRenderer.invoke('split:shell:focus',index),
  onStatus:callback=>ipcRenderer.on('split:status',(_event,rows)=>callback(rows)),
 }));
}
const split=process.argv.includes('--refos-split-pane');
const channel=name=>(split?'split:':'')+name;
contextBridge.exposeInMainWorld('refosTmDesktop', Object.freeze({
  desktopStatus: () => ipcRenderer.invoke(channel('desktop:status')),
  openVenueServer: () => ipcRenderer.invoke(channel('desktop:venue')),
  openSplitScreen:()=>ipcRenderer.invoke('desktop:split'),
  request: (route, body) => ipcRenderer.invoke(channel('tm:request'), route, body),
  setSyncActive: active => ipcRenderer.invoke(channel('tm:active'), active),
  openWebsite: website => ipcRenderer.invoke('tm:open', website),
  networkHelp: (action, website) => ipcRenderer.invoke('tm:network-help', action, website),
  connectionError: () => ipcRenderer.invoke('tm:connection-error'),
  savedWebsite: () => ipcRenderer.invoke('tm:website'),
}));
