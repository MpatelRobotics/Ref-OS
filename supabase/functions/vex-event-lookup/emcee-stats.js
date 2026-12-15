import {normalizeCode} from './lookup.js';
import {vexMatchIsScored} from './matches.js';
const BASE='https://events.vex.com/api/v2/';
const clean=value=>typeof value==='string'?value.trim().slice(0,300):'';
const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
const average=rows=>rows.length?rows.reduce((a,b)=>a+b,0)/rows.length:null;
const best=rows=>rows.length?Math.max(...rows):null;
export function summarizeEmceeStats({team,event,rankings=[],matches=[],skills=[],awards=[],events=[]},now=new Date()) {
 const ranks=[...new Map(rankings.map(r=>[`${r.event?.id}:${r.division?.id??''}`,r])).values()];
 const qualified=ranks.filter(r=>[r.wins,r.losses,r.ties].every(valid)&&r.wins+r.losses+r.ties>0);
 const record=qualified.length?qualified.reduce((r,v)=>({wins:r.wins+v.wins,losses:r.losses+v.losses,ties:r.ties+v.ties}),{wins:0,losses:0,ties:0}):null;
 const scored=matches.filter(m=>m.round!==1&&m.alliances?.some(a=>a.teams?.some(t=>t.team?.id===team.id))&&vexMatchIsScored(m));
 const scores=scored.flatMap(m=>{const alliance=m.alliances?.find(a=>a.teams?.some(t=>t.team?.id===team.id));return valid(alliance?.score)?[alliance.score]:[];});
 const byEvent=new Map();
 for(const s of skills){if(!valid(s.score)||!Number.isSafeInteger(s.event?.id))continue;const type=String(s.type).toLowerCase();const key=/^(driver|driving)$/.test(type)?'driving':/^(programming|autonomous|coding)$/.test(type)?'autonomous':null;if(!key)continue;const row=byEvent.get(s.event.id)||{};row[key]=Math.max(row[key]??0,s.score);byEvent.set(s.event.id,row);}
 const eventMap=new Map(events.map(e=>[e.id,e]));
 const resultEvents=new Set([...qualified,...scored,...skills,...awards].map(r=>r.event?.id).filter(Number.isSafeInteger));
 return {number:clean(team.number),teamName:clean(team.team_name),robotName:clean(team.robot_name),organization:clean(team.organization),location:[team.location?.city,team.location?.region,team.location?.country].map(clean).filter(Boolean).join(', '),grade:clean(team.grade),season:{id:event.season.id,name:clean(event.season.name)},checkedAt:now.toISOString(),record,winPercentage:record?100*record.wins/(record.wins+record.losses+record.ties):null,eventsPlayed:resultEvents.size,averageQualificationRank:average(qualified.map(r=>r.rank).filter(n=>valid(n)&&n>0)),highestMatchScore:best(scores),averageMatchScore:average(scores),skills:{driving:best([...byEvent.values()].map(r=>r.driving).filter(valid)),autonomous:best([...byEvent.values()].map(r=>r.autonomous).filter(valid)),combined:best([...byEvent.values()].filter(r=>valid(r.driving)&&valid(r.autonomous)).map(r=>r.driving+r.autonomous))},awards:awards.map(a=>({title:clean(a.title),event:clean(eventMap.get(a.event?.id)?.name||a.event?.name),date:eventMap.get(a.event?.id)?.start||null})).sort((a,b)=>String(b.date||'').localeCompare(String(a.date||''))),source:'VEX Events API'};
}
export async function fetchEmceeStats(number,code,token,fetcher=fetch,now=new Date(),pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))) {
 number=String(number||'').trim().toUpperCase();code=normalizeCode(code);
 if(!/^[A-Z0-9-]{1,20}$/.test(number))throw Error('VEX team number is invalid.');
 if(!token)throw Error('VEX season stats are not configured.');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),45000);let requested=false;
 const pages=async(path,params={})=>{const rows=[];for(let page=1;page<=10;page++){if(requested)await pause(700);requested=true;const url=new URL(path,BASE);for(const [k,v]of Object.entries({...params,page,per_page:250}))url.searchParams.set(k,String(v));const res=await fetcher(url,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},signal:controller.signal,redirect:'error'});if(!res.ok)throw Error(res.status===429?'VEX API is busy. Try again in a minute.':'Could not retrieve VEX season stats. Try again later.');const data=await res.json();const last=Number(data.meta?.last_page);if(!Array.isArray(data.data)||!Number.isInteger(last)||last<page||last>10)throw Error('VEX season data is incomplete. Try again later.');rows.push(...data.data);if(page===last)return rows;}throw Error('VEX season data is too large.');};
 try{
  const found=(await pages('events',{'sku[]':code})).filter(e=>e.sku===code);const event=found.length===1?found[0]:null;
  if(!Number.isSafeInteger(event?.season?.id)||!Number.isSafeInteger(event?.program?.id))throw Error('VEX event season is unavailable.');
  const teams=(await pages('teams',{'number[]':number,'program[]':event.program.id})).filter(t=>String(t.number).toUpperCase()===number&&t.program?.id===event.program.id);
  if(teams.length!==1||!Number.isSafeInteger(teams[0]?.id))throw Error('No unique VEX team found for this program.');
  const team=teams[0],bundle={team,event};
  for(const kind of ['rankings','matches','skills','awards','events'])bundle[kind]=await pages(`teams/${team.id}/${kind}`,{'season[]':event.season.id});
  return summarizeEmceeStats(bundle,now);
 }finally{clearTimeout(timer);}
}
