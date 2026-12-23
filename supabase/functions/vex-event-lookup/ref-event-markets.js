import {fetchEmceeStats} from './emcee-stats.js';
import {normalizeCode} from './lookup.js';
import {mapVexScores,mapVexRankings} from './matches.js';
import {detectCompetitionProgram} from '../_shared/competitionProgram.js';
import {estimateRefForecast} from '../_shared/refForecast.js';
const feeds=new Map(),pending=new Map(),preparing=new Map();
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&[...a].sort().join('|')===[...b].sort().join('|');
export function normalizeRefMatches(rows,program,now=Date.now()){
 const normalized=rows.flatMap(raw=>{const m=mapVexScores([raw],false,program)[0];if(!m||m.phase==='practice'||!Number.isSafeInteger(raw.id)||raw.id<1)return [];
  const time=raw.scheduled??raw.scheduled_at;const valid=typeof time==='string'&&/(Z|[+-]\d{2}:\d{2})$/.test(time)&&Number.isFinite(Date.parse(time));
  const scheduledAt=valid?new Date(time).toISOString():null;
  const score=mapVexScores([raw],true,program)[0];const cancelled=raw.cancelled===true||/^(cancelled|canceled|abandoned)$/i.test(String(raw.status||''));const started=raw.started===true||typeof raw.started==='string'&&Number.isFinite(Date.parse(raw.started));
  return [{...m,matchId:raw.id,scheduledAt,cancelled,started:!!started,score:score?{redScore:score.redScore,blueScore:score.blueScore,outcome:score.redScore>score.blueScore?'yes':'no'}:null,label:typeof raw.name==='string'?raw.name.slice(0,100):`${m.phase.toUpperCase()} ${m.num}`}];
 });
 const count=new Map();for(const m of normalized){const key=m.phase+':'+m.num;count.set(key,(count.get(key)||0)+1);}
 return normalized.map(m=>({...m,reason:count.get(m.phase+':'+m.num)>1?'Ambiguous published match identity':m.cancelled?'Published match is cancelled':m.score?'Published result already available':m.started?'Match already started':!m.scheduledAt?'No verified published start time':Date.parse(m.scheduledAt)<now+7*60000?'Inside the pre-match closing window':null}));
}
export async function fetchRefEventFeed(code,division,token,fetcher=fetch){
 code=normalizeCode(code);if(!token)throw Error('VEX event access is not configured.');const key=code+':'+(division||'');const cached=feeds.get(key);if(cached&&Date.now()-Date.parse(cached.checkedAt)<15000)return cached;if(pending.has(key))return pending.get(key);
 const job=(async()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);const get=async path=>{const response=await fetcher(new URL(path,'https://events.vex.com/api/v2/'),{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},signal:controller.signal,redirect:'error'});if(!response.ok)throw Error('VEX Events is unavailable. Try again later.');return response.json();};
  try{const found=await get('events?sku%5B%5D='+encodeURIComponent(code));const matches=found.data?.filter(e=>e.sku?.toUpperCase()===code);if(matches?.length!==1||!Number.isSafeInteger(matches[0].id))throw Error('No unique published VEX event was found.');const event=await get('events/'+matches[0].id);const program=detectCompetitionProgram({...event,code});if(!['v5','vexu'].includes(program))throw Error('Actual match markets currently support V5 and VEX U.');const divisions=(event.divisions||[]).filter(d=>Number.isSafeInteger(d.id)).map(d=>({id:d.id,name:String(d.name||'Division '+d.id)}));
   if(!division)return {code,program,eventName:String(event.name||code),divisions,matches:[],rankings:[],checkedAt:new Date().toISOString()};if(!divisions.some(d=>d.id===Number(division)))throw Error('Choose a valid published VEX division.');
   const pages=async kind=>{const all=[];for(let page=1;page<=20;page++){const data=await get(`events/${event.id}/divisions/${Number(division)}/${kind}?page=${page}&per_page=250`);const last=Number(data.meta?.last_page);if(!Array.isArray(data.data)||!Number.isSafeInteger(last)||last<page||last>20)throw Error('The published schedule or standings are incomplete.');all.push(...data.data);if(page===last)return all;}throw Error('Published data exceeds the supported page limit.');};
   const [rows,rankings]=await Promise.all([pages('matches'),pages('rankings')]);const feed={code,program,eventName:String(event.name||code),division:Number(division),divisions,matches:normalizeRefMatches(rows,program),rankings:mapVexRankings(rankings,program),checkedAt:new Date().toISOString()};if(feeds.size>=50)feeds.delete(feeds.keys().next().value);feeds.set(key,feed);return feed;
  }finally{clearTimeout(timer);}})().finally(()=>pending.delete(key));pending.set(key,job);return job;
}
export async function refEventMarkets(body,client,admin,token,fetchFeed=fetchRefEventFeed,lookupStats=fetchEmceeStats){
 const permission=await client.rpc('refos_is_developer');if(permission.error||permission.data!==true)return {status:403,body:{error:'Developer access required for actual match markets.'}};
 const identity=await client.auth.getUser();if(identity.error||!identity.data?.user?.id)return {status:401,body:{error:'Sign in again.'}};
 try{
  if(body.operation==='verify'){
   if(!/^[0-9a-f-]{36}$/i.test(String(body.marketId||'')))throw Error('Choose an event market.');const {data:m,error}=await admin.from('ref_markets').select('*').eq('id',body.marketId).maybeSingle();if(error||!m||m.demo)throw Error('Choose an actual event market.');
   const feed=await fetchFeed(m.vex_code,m.vex_division,token);const found=feed.matches.filter(row=>row.matchId===Number(m.vex_match_id));let result=null,close=null;
   if(found.length!==1)result={kind:'removed',checkedAt:feed.checkedAt};else{const row=found[0];if(!same(row.red,m.red_teams)||!same(row.blue,m.blue_teams)||row.phase!==m.match_phase||row.num!==m.match_num)result={kind:'reassigned',checkedAt:feed.checkedAt};else if(row.cancelled)result={kind:'cancelled',checkedAt:feed.checkedAt};else if(row.score)result={kind:'score',...row.score,checkedAt:feed.checkedAt,source:'VEX Events API'};else if(row.started)result={kind:'started',checkedAt:feed.checkedAt};else if(!row.scheduledAt)result={kind:'reassigned',reason:'Published start time removed',checkedAt:feed.checkedAt};if(row.scheduledAt)close=new Date(Date.parse(row.scheduledAt)-5*60000).toISOString();
    if(!result){const local=await admin.from('matches').select('red,blue,red_score,blue_score').eq('event_id',m.event_id).eq('phase',m.match_phase).eq('num',m.match_num).limit(50);if(local.error)throw Error('Could not verify REF-OS match completion.');if(local.data?.some(match=>same(match.red,m.red_teams)&&same(match.blue,m.blue_teams)&&(match.red_score!==null||match.blue_score!==null)))result={kind:'started',reason:'REF-OS has a recorded match score; waiting for published VEX result.',checkedAt:feed.checkedAt};}
   }
   const saved=await admin.rpc('_ref_verify_match_market',{p_market:m.id,p_verified:feed.checkedAt,p_result:result,p_close:close});if(saved.error)throw Error('Could not save official match verification.');return {status:200,body:{verifiedAt:feed.checkedAt,result,closesAt:close}};
  }
  const eventId=String(body.eventId||'');if(!/^[0-9a-f-]{36}$/i.test(eventId))throw Error('Choose a REF-OS event.');const setting=await admin.from('event_settings').select('value').eq('event_id',eventId).eq('key','vex_event').maybeSingle();if(setting.error||!setting.data?.value?.code)throw Error('Choose an event linked to VEX Events.');
  const division=body.division?Number(body.division):null;const feed=await fetchFeed(setting.data.value.code,division,token);if(!division)return {status:200,body:{needsDivision:true,divisions:feed.divisions,code:feed.code}};
  const candidates=feed.matches.filter(m=>!m.score&&!m.started).sort((a,b)=>Number(Boolean(a.reason))-Number(Boolean(b.reason))||(Date.parse(a.scheduledAt)||Infinity)-(Date.parse(b.scheduledAt)||Infinity)).slice(0,40);
  const numbers=[...new Set(candidates.flatMap(m=>[...m.red,...m.blue]))];let cached=[];if(numbers.length){const stored=await admin.from('emcee_team_stats_cache').select('number,data,updated_at').eq('event_id',eventId).eq('event_code',feed.code).in('number',numbers);if(stored.error)throw Error('Could not retrieve emcee stats for the match schedule.');cached=stored.data||[];}
  if(body.operation==='prepare'){
   if(!Array.isArray(body.matchIds)||body.matchIds.length!==1)throw Error('Select one match to prepare its season stats.');const chosen=candidates.find(m=>m.matchId===body.matchIds[0]);if(!chosen||chosen.reason)throw Error('Choose an eligible future match.');
   const needed=[...chosen.red,...chosen.blue].filter(number=>!cached.some(row=>row.number===number&&row.data?.record&&Number(row.data.record.wins)+Number(row.data.record.losses)+Number(row.data.record.ties)>=5));
   for(let offset=0;offset<needed.length;offset+=2)await Promise.all(needed.slice(offset,offset+2).map(async number=>{const key=eventId+':'+feed.code+':'+number;let job=preparing.get(key);if(!job){job=lookupStats(number,feed.code,token).then(async stats=>{const saved=await admin.from('emcee_team_stats_cache').upsert({event_id:eventId,number,event_code:feed.code,data:stats,updated_at:new Date().toISOString()});if(saved.error)throw Error('Could not cache the selected match statistics.');}).finally(()=>preparing.delete(key));preparing.set(key,job);}await job;}));
   return {status:200,body:{prepared:true,teamsChecked:needed.length}};
  }
  const rows=candidates.map(m=>{const forecast={...estimateRefForecast(m.red,m.blue,cached,feed.rankings),checkedAt:feed.checkedAt,sources:['Cached emcee season records','VEX Events API schedule and qualification standings']};return {...m,forecast,reason:m.reason||(forecast.yesEstimate===null?'Insufficient published statistics for a starting estimate':null)};});
  if(body.operation==='import'){
   if(!Array.isArray(body.matchIds)||body.matchIds.length<1||body.matchIds.length>20||!body.matchIds.every(Number.isSafeInteger))throw Error('Choose up to 20 published matches.');const ids=[];
   for(const id of [...new Set(body.matchIds)]){const row=rows.find(r=>r.matchId===id);if(!row||row.reason)throw Error('A selected match is no longer eligible. Reload the published schedule.');const saved=await admin.rpc('_ref_import_match_market',{p_actor:identity.data.user.id,p_payload:{eventId,division,code:feed.code,matchId:row.matchId,phase:row.phase,num:row.num,red:row.red,blue:row.blue,scheduledAt:row.scheduledAt,forecast:row.forecast,verifiedAt:feed.checkedAt,title:feed.eventName.slice(0,85)+' / '+row.label+': Will red outscore blue?'}});if(saved.error)throw Error('Could not create a verified match market. Reload the schedule and try again.');ids.push(saved.data);}
   return {status:200,body:{marketIds:ids}};
  }
  return {status:200,body:{eventName:feed.eventName,code:feed.code,divisions:feed.divisions,division,matches:rows,checkedAt:feed.checkedAt,message:'Showing the next 40 unscored published matches. Only eligible future matches with enough statistics can be imported.'}};
 }catch(error){return {status:400,body:{error:error.message||'Could not process event matches.'}};}
}
