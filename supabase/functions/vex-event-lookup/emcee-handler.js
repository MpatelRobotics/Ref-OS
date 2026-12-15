import {fetchEmceeStats} from './emcee-stats.js';
const pending=new Map();
export async function loadEmceeTeamStats(body,client,admin,userId,token,lookup=fetchEmceeStats) {
 const eventId=String(body.eventId||''),number=String(body.number||'').trim().toUpperCase();
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(eventId)||!/^[A-Z0-9-]{1,20}$/.test(number))return {status:400,body:{error:'Choose an event team.'}};
 // Verify the actual membership on every request, even when a cached response exists.
 const membership=await client.from('event_members').select('role').eq('event_id',eventId).eq('user_id',userId).maybeSingle();
 if(membership.error||membership.data?.role!=='emcee')return {status:403,body:{error:'Emcee access is required for season stats.'}};
 const [event,team,setting]=await Promise.all([
  client.from('events').select('id').eq('id',eventId).is('archived_at',null).maybeSingle(),
  client.from('teams').select('number').eq('event_id',eventId).eq('number',number).maybeSingle(),
  client.from('event_settings').select('value').eq('event_id',eventId).eq('key','vex_event').maybeSingle()
 ]);
 if(event.error||!event.data||team.error||!team.data)return {status:403,body:{error:'Choose a team from this active event.'}};
 const code=setting.data?.value?.code;
 if(setting.error||!code)return {status:200,body:{unavailable:true,message:'Link a VEX Events event code to load this event’s season stats.'}};
 const cached=await admin.from('emcee_team_stats_cache').select('data,event_code,updated_at').eq('event_id',eventId).eq('number',number).maybeSingle();
 const saved=!cached.error&&cached.data?.event_code===code?cached.data:null;
 if(saved&&body.refresh!==true)return {status:200,body:saved.data};
 const key=eventId+':'+number+':'+code;
 try{
  let job=pending.get(key);
  if(!job){job=lookup(number,code,token).then(async stats=>{await admin.from('emcee_team_stats_cache').upsert({event_id:eventId,number,event_code:code,data:stats,updated_at:new Date().toISOString()});return stats;}).finally(()=>pending.delete(key));pending.set(key,job);}
  return {status:200,body:await job};
 }catch(error){if(saved)return {status:200,body:{...saved.data,stale:true,message:'Showing previously downloaded season stats. New data is temporarily unavailable.'}};throw error;}
}
export async function preloadSavedEmceeStats(body,client,admin,userId) {
 const eventId=String(body.eventId||'');
 if(!/^[0-9a-f-]{36}$/i.test(eventId))return {status:400,body:{error:'Choose an event.'}};
 const membership=await client.from('event_members').select('role').eq('event_id',eventId).eq('user_id',userId).maybeSingle();
 if(membership.error||membership.data?.role!=='emcee')return {status:403,body:{error:'Emcee access is required for season stats.'}};
 const [event,setting]=await Promise.all([client.from('events').select('id').eq('id',eventId).is('archived_at',null).maybeSingle(),client.from('event_settings').select('value').eq('event_id',eventId).eq('key','vex_event').maybeSingle()]);
 if(event.error||!event.data)return {status:403,body:{error:'Choose an active event.'}};
 if(setting.error)throw Error('Could not retrieve saved season stats.');
 const code=setting.data?.value?.code;if(!code)return {status:200,body:{teams:[]}};
 const numbers=new Set();
 for(let offset=0;offset<10000;offset+=500){const result=await client.from('teams').select('number').eq('event_id',eventId).order('number').range(offset,offset+499);if(result.error)throw Error('Could not retrieve event teams.');for(const row of result.data||[])numbers.add(row.number);if((result.data||[]).length<500)break;}
 const teams=[];
 for(let offset=0;offset<10000;offset+=500){const result=await admin.from('emcee_team_stats_cache').select('number,data').eq('event_id',eventId).eq('event_code',code).order('number').range(offset,offset+499);if(result.error)throw Error('Could not retrieve saved season stats.');for(const row of result.data||[])if(numbers.has(row.number))teams.push(row);if((result.data||[]).length<500)break;}
 return {status:200,body:{teams}};
}
