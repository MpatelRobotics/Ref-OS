import {fetchVexStandings} from './matches.js';
import {estimateRefForecast} from '../_shared/refForecast.js';
export async function refForecast(body,client,admin,token,fetchStandings=fetchVexStandings){
 const allowed=await client.rpc('refos_is_developer');if(allowed.error||allowed.data!==true)return {status:403,body:{error:'Developer access required for REF forecasts.'}};
 const eventId=String(body.eventId||''),red=body.red,blue=body.blue;
 if(!/^[0-9a-f-]{36}$/i.test(eventId)||!Array.isArray(red)||!Array.isArray(blue)||red.length<1||red.length>2||blue.length<1||blue.length>2||new Set([...red,...blue]).size!==red.length+blue.length||![...red,...blue].every(n=>typeof n==='string'&&/^[A-Z0-9-]{1,20}$/.test(n)))return {status:400,body:{error:'Choose an event and distinct red and blue team numbers.'}};
 const setting=await admin.from('event_settings').select('value').eq('event_id',eventId).eq('key','vex_event').maybeSingle();const code=setting.data?.value?.code;
 if(setting.error||!code)return {status:400,body:{error:'Choose an event linked to VEX Events.'}};
 const roster=await admin.from('teams').select('number').eq('event_id',eventId).in('number',[...red,...blue]);
 if(roster.error||roster.data?.length!==red.length+blue.length)return {status:400,body:{error:'Choose teams registered in this event.'}};
 const cached=await admin.from('emcee_team_stats_cache').select('number,data,updated_at').eq('event_id',eventId).eq('event_code',code).in('number',[...red,...blue]);
 if(cached.error)return {status:503,body:{error:'Could not retrieve saved emcee statistics.'}};
 let standings;
 try{standings=await fetchStandings(code,body.division||setting.data.value.division||null,token,fetch,'rankings');}catch{return {status:502,body:{error:'VEX Events standings are unavailable. Try again later; no estimate was fabricated.'}};}
 if(!['v5','vexu'].includes(standings.program))return {status:400,body:{error:'Head-to-head estimates currently support V5 and VEX U only.'}};
 if(!body.division&&!setting.data.value.division&&standings.divisions?.length)return {status:200,body:{needsDivision:true,divisions:standings.divisions,code}};
 return {status:200,body:{...estimateRefForecast(red,blue,cached.data||[],standings.rankings||[]),sourceType:'actual_competition_data',divisions:standings.divisions||[],division:Number(body.division||setting.data.value.division)||null,code,eventId,red,blue,checkedAt:new Date().toISOString(),sources:['Saved emcee season statistics','VEX Events API qualification standings'],officialResult:false}};
}
