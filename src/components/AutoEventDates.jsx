import {useEffect,useRef} from 'react';
// Older linked events may only have a code. Populate their public dates once an Admin opens them.
export default function AutoEventDates({api,eventId,details,enabled,onSaved,expectedProgram}) {
 const callback=useRef(onSaved);callback.current=onSaved;
 useEffect(()=>{
  if(!enabled||!details?.code||details.start)return;
  let active=true;
  (async()=>{
   const found=await api.lookupVexEvent(details.code,expectedProgram);
   if(!active||!found.start)return;
   const current=await api.getEventSetting(eventId,'vex_event');
   if(!active||current?.value?.code!==details.code||current.value.start)return;
   const row=await api.upsertEventSetting(eventId,'vex_event',{...current.value,start:found.start,end:found.end||''});
   if(active)callback.current(row);
  })().catch(()=>{});
  return()=>{active=false;};
 },[api,eventId,details?.code,details?.start,enabled,expectedProgram]);
 return null;
}
