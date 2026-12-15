export function eliminationStatsTeams(teams,matches) {
 const roster=new Set(teams.map(t=>t.number));
 return [...new Set(Object.values(matches).filter(m=>["r16","qf","sf","final"].includes(m.phase)).sort((a,b)=>Number(!!(a.winner||a.redScore>0||a.blueScore>0))-Number(!!(b.winner||b.redScore>0||b.blueScore>0))||a.num-b.num).flatMap(m=>[...(m.red||[]),...(m.blue||[])]))].filter(n=>roster.has(n));
}
// Saved snapshots have no expiry. Only an explicit refresh replaces data.
export function createEmceeStatsStore({request,read=async()=>null,write=async()=>{},now=Date.now,pause=ms=>new Promise(r=>setTimeout(r,ms)),interval=2300}) {
 const entries=new Map(),listeners=new Map(),bulk=new Map(),waiting=[];let working=false,lastStart=-Infinity;
 const key=(eventId,number,code='')=>JSON.stringify(['emcee-stats-v2',eventId,code,number]);
 const entry=k=>{if(!entries.has(k))entries.set(k,{});return entries.get(k);};
 const emit=(k,data)=>{for(const listener of listeners.get(k)||[])listener(data);};
 const save=async(k,data)=>{const e=entry(k);e.data=data;e.error=null;emit(k,data);await write(k,data).catch(()=>{});return data;};
 async function work(){if(working)return;working=true;try{while(waiting.length){await pause(Math.max(0,interval-(now()-lastStart)));waiting.sort((a,b)=>b.priority-a.priority);const job=waiting.shift();lastStart=now();try{job.resolve(await job.run());}catch(error){job.reject(error);}}}finally{working=false;}}
 const enqueue=(run,priority=1)=>new Promise((resolve,reject)=>{waiting.push({run,priority,resolve,reject});void work();});
 const hydrate=async k=>{const e=entry(k);if(e.data)return e.data;if(!e.diskJob)e.diskJob=read(k).catch(()=>null).then(data=>{if(data&&!e.data){e.data=data;emit(k,data);}return e.data;});return e.diskJob;};
 const peek=(eventId,number,{code=''}={})=>entries.get(key(eventId,number,code))?.data;
 const subscribe=(eventId,number,listener,{code=''}={})=>{const k=key(eventId,number,code);if(!listeners.has(k))listeners.set(k,new Set());listeners.get(k).add(listener);return()=>{listeners.get(k)?.delete(listener);if(!listeners.get(k)?.size)listeners.delete(k);};};
 function load(eventId,number,{code='',refresh=false,priority=1}={}) {
  const k=key(eventId,number,code),e=entry(k);
  if(!refresh&&e.data)return Promise.resolve(e.data);
  if(e.job)return e.job;
  if(!refresh&&e.error)return Promise.reject(e.error);
  const job=(async()=>{try{
   if(!refresh){const saved=await hydrate(k);if(saved)return saved;}
   const data=await enqueue(()=>request({action:'emcee-team-stats',eventId,number,refresh}),priority);
   return await save(k,data);
  }catch(error){e.error=error;throw error;}finally{if(e.job===job)e.job=null;}})();
  e.job=job;return job;
 }
 async function preload(eventId,numbers,{code='',refresh=false,signal,onProgress=()=>{}}={}) {
  numbers=[...new Set(numbers.filter(Boolean))];let failed=0;
  const report=loading=>onProgress({loading,total:numbers.length,ready:numbers.filter(n=>peek(eventId,n,{code})).length,failed});report(true);
  if(!refresh){
   await Promise.all(numbers.map(number=>hydrate(key(eventId,number,code))));
   const scope=JSON.stringify([eventId,code]);if(!bulk.has(scope))bulk.set(scope,enqueue(()=>request({action:'emcee-preload',eventId}),2));
   try{const result=await bulk.get(scope);for(const row of result.teams||[]){if(!peek(eventId,row.number,{code})&&numbers.includes(row.number))await save(key(eventId,row.number,code),row.data);}}catch{}
  }
  report(true);
  for(const number of numbers){if(signal?.aborted)return;try{await load(eventId,number,{code,refresh,priority:0});}catch{failed++;}if(!signal?.aborted)report(true);}
  if(!signal?.aborted)report(false);
 }
 return {load,peek,subscribe,preload};
}
