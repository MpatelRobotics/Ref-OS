import {useEffect,useRef} from 'react';
let sequence=0,pending=0;
const entries=[];
// Overlay history entries let browser/Android Back dismiss one layer at a time.
window.addEventListener('popstate',event=>{
  if(pending){pending--;event.refosOverlayHandled=true;return;}
  const top=entries.at(-1);
  if(!top || event.state?.refosOverlay===top.id)return;
  event.refosOverlayHandled=true;
  if(top.close()===false)history.pushState({...history.state,refosOverlay:top.id},'');
},true);
window.addEventListener('refos:android-back',event=>{
  const top=entries.at(-1);
  if(top){event.preventDefault();top.close();}
});
export default function useBackDismiss(open,onClose){
 const close=useRef(onClose);close.current=onClose;
 useEffect(()=>{
  if(!open)return;
  const id=++sequence;let active=true,entry;
  queueMicrotask(()=>{if(!active)return;entry={id,close:()=>close.current()};entries.push(entry);history.pushState({...history.state,refosOverlay:id},'');});
  return()=>{
   active=false;if(!entry)return;
   const index=entries.indexOf(entry);if(index!==-1)entries.splice(index,1);
   if(history.state?.refosOverlay===id){pending++;history.back();}
  };
 },[open]);
}
