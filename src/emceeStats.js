import {supabase} from './supabaseClient';
const cache=new Map();let queue=Promise.resolve();
export function loadEmceeTeamStats(eventId,number) {
 const key=eventId+':'+number,existing=cache.get(key);
 if(existing&&existing.until>Date.now())return existing.job;
 // Fetch the four match teams in turn rather than bursting against VEX's API.
 const job=queue.catch(()=>{}).then(async()=>{
  const {data,error}=await supabase.functions.invoke('vex-event-lookup',{body:{action:'emcee-team-stats',eventId,number}});
  if(error){let message='Season stats are unavailable. Check your connection and try again.';try{const body=await error.context?.json();if(typeof body?.error==='string')message=body.error;}catch{}throw Error(message);}
  if(!data||(!data.unavailable&&(!data.number||!data.season)))throw Error('Season stats are incomplete. Try again later.');
  return data;
 });
 queue=job;cache.set(key,{job,until:Date.now()+600000});job.catch(()=>{if(cache.get(key)?.job===job)cache.delete(key);});return job;
}
