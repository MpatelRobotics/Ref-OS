import {detectCompetitionProgram,assertEventCodeProgram} from '../_shared/competitionProgram.js';
const BASE='https://events.vex.com/api/v2/';
export async function fetchVexStandings(code, division, token, fetcher=fetch, kind='rankings', expectedProgram) {
 assertEventCodeProgram(code,expectedProgram);
 if(!['rankings','skills','scores'].includes(kind))throw new Error('VEX API sync supports qualification rankings, Skills and scores only.');
 if(!token)throw new Error('VEX standings sync is not configured. Contact the developer.');
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),25000);
 const get=async(path,params={})=>{const url=new URL(path,BASE);Object.entries(params).forEach(([k,v])=>url.searchParams.set(k,String(v)));const res=await fetcher(url,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},signal:controller.signal,redirect:'error'});if(!res.ok)throw new Error('Could not retrieve VEX standingses. Try again later.');return res.json();};
 try {
  const events=await get('events',{'sku[]':code});const found=events.data?.filter(e=>e.sku?.toUpperCase()===code);
  if(found?.length!==1||!Number.isSafeInteger(found[0].id))throw new Error('No unique event found for that code.');
  const event=await get('events/'+found[0].id);
  const program=detectCompetitionProgram({...event,code})||'v5';
  const divisions=(event.divisions||[]).filter(d=>Number.isSafeInteger(d.id)).map(d=>({id:d.id,name:String(d.name||'Division '+d.id)}));
  if(kind!=='skills'&&!division)return {code,program,divisions,rankings:[],skills:[]};
  if(kind!=='skills'&&!divisions.some(d=>d.id===Number(division)))throw new Error('VEX division is not available for this event.');
  const rows=[];
  for(let page=1;page<=20;page++){const result=await get(kind==='skills'?`events/${found[0].id}/skills`:`events/${found[0].id}/divisions/${Number(division)}/${kind==='scores'?'matches':kind}`,{page,per_page:250});const last=Number(result.meta?.last_page);if(!Array.isArray(result.data)||!Number.isInteger(last)||last<page||last>20)throw new Error('VEX standings pagination is incomplete. No standings were imported.');rows.push(...result.data);if(page===last)break;}
  let teams;
  if(kind==='scores'){
   const roster=[];
   for(let page=1;page<=20;page++){
    const result=await get(`events/${found[0].id}/teams`,{page,per_page:250});
    const last=Number(result.meta?.last_page);
    if(!Array.isArray(result.data)||!Number.isInteger(last)||last<page||last>20)throw Error('VEX roster pagination is incomplete. No roster was imported.');
    roster.push(...result.data);if(page===last)break;
   }
   teams=mapVexTeams(roster);
  }
  const warnings=[];
  const scores=kind==='scores'?mapVexScores(rows,true,program):[];
  const notScored=kind==='scores'?rows.filter(row=>['iq','air'].includes(program)?!mapVexScores([row],true,program).length:!vexMatchIsScored(row)).length:0;
  return {code,program,divisions,kind,warnings,teams,upstreamRows:rows.length,rankings:kind==='rankings'?mapVexRankings(rows,program):[],skills:kind==='skills'?mapVexSkills(rows,program):[],scores,matches:kind==='scores'?mapVexScores(rows,false,program):[],scoreSummary:kind==='scores'?{received:rows.length,notScored,unsupported:rows.length-notScored-scores.length}:undefined,scoreDiagnostics:kind==='scores'?describeVexScores(rows,scores):undefined,checkedAt:new Date().toISOString()};
 }finally{clearTimeout(timer);}
}

export function mapVexRankings(rows,program='v5') {
 const seen=new Set();return rows.map(row=>{
 const number=String(row.team?.name||'').trim().toUpperCase();
 if(!/^[A-Z0-9-]+$/.test(number)||!Number.isInteger(row.rank)||row.rank<1||seen.has(number))throw new Error('VEX returned incomplete or duplicate rankings.');seen.add(number);
 return {number,rank:row.rank,...(['iq','air'].includes(program)?{avgPoints:[row.average_points,row.average_score,row.averagePoints,row.avgPoints].find(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0)??null,played:[row.matches_played,row.matchesPlayed,row.played].find(v=>Number.isSafeInteger(v)&&v>=0)??null}:{}),w:row.wins??null,l:row.losses??null,t:row.ties??null,wp:row.wp??null,ap:row.ap??null,sp:row.sp??null};
 });
}
export function mapVexSkills(rows,program='v5') {
 const teams=new Map(), publishedRanks=new Map();for(const row of rows){
 if(!['driver','programming'].includes(row.type))throw new Error('VEX Skills format is not supported for this event.');
 const number=String(row.team?.name||'').trim().toUpperCase();
 if(!/^[A-Z0-9-]+$/.test(number)||!Number.isFinite(row.score)||row.score<0)throw new Error('VEX returned incomplete Skills scores.');
 const previous=teams.get(number)||{number,driver:null,programming:null,rank:null};if(['iq','air'].includes(program)&&Number.isSafeInteger(row.rank)&&row.rank>0){const ranks=publishedRanks.get(number)||new Set();ranks.add(row.rank);publishedRanks.set(number,ranks);previous.rank=ranks.size===1?row.rank:null;}previous[row.type]=Math.max(previous[row.type]??0,row.score);teams.set(number,previous);
 }
 return [...teams.values()].map(row=>({...row,total:(row.driver??0)+(row.programming??0)})).sort((a,b)=>(['iq','air'].includes(program)&&a.rank&&b.rank?a.rank-b.rank:0)||b.total-a.total||a.number.localeCompare(b.number,'en',{numeric:true}));
}



export function vexMatchIsScored(row){
 // VEX can supply the scoring time instead of a boolean completion flag.
 // VEX can leave scored=false even after publishing nonzero alliance scores.
 // Use those scores as evidence; 0-0 still requires explicit completion metadata.
 if(row.scored===true || typeof row.scored==='string' && /^\d{4}-\d{2}-\d{2}[T ]/.test(row.scored) && Number.isFinite(Date.parse(row.scored)))return true;
 if(row.scored!==false && row.scored!==undefined && row.scored!==null && row.scored!=='')return false;
 const red=row.alliances?.find(a=>a.color==='red'),blue=row.alliances?.find(a=>a.color==='blue');
 return Number.isInteger(red?.score)&&red.score>=0&&Number.isInteger(blue?.score)&&blue.score>=0&&(red.score>0||blue.score>0);
}
// Bounded public match facts only; never return raw upstream objects or credentials.
export function describeVexScores(rows,scores){
 const alliance=(row,color)=>Array.isArray(row.alliances)?row.alliances.find(a=>a.color===color):null;
 const published=rows.filter(row=>['red','blue'].some(color=>Number.isInteger(alliance(row,color)?.score)&&alliance(row,color).score>0));
 const message=scores.length?'VEX returned scores ready to match against your imported schedule.':!rows.length?'VEX returned no matches for this division. Check the selected event and division.':published.length?'VEX returned nonzero scores, but the app rejected their completion status or match format. See the examples below.':'VEX returned no nonzero alliance scores for this division. The website may have newer results, or this may be a different division or League session.';
 const samples=rows.slice(0,5).map(row=>({
  round:Number.isInteger(row.round)?row.round:null,number:Number.isInteger(row.matchnum)?row.matchnum:null,
  redScore:Number.isInteger(alliance(row,'red')?.score)?alliance(row,'red').score:null,
  blueScore:Number.isInteger(alliance(row,'blue')?.score)?alliance(row,'blue').score:null,
  completion:row.scored===false?(vexMatchIsScored(row)?'Published scores detected despite unscored flag':'Marked unscored'):row.scored===true?'Marked scored':row.scored==null||row.scored===''?'Completion flag missing':vexMatchIsScored(row)?'Scoring time supplied':'Unrecognized completion value',
  accepted:vexMatchIsScored(row)
 }));
 return {message,samples};
}
export function mapVexScores(rows, scoredOnly=true, program='v5'){
 const result=[];
 for(const row of rows){
  const field = [row.field_name, row.field?.name, row.field].find(value => typeof value === 'string' && value.trim() || Number.isSafeInteger(value) && value > 0);
  const fieldData = field == null ? {} : {field:String(field).trim()};
  if(['iq','air'].includes(program)){
   const phase={1:'practice',2:'qual',5:'final',15:'final'}[row.round];
   const alliances=row.alliances;
   if(!phase||!Number.isSafeInteger(row.matchnum)||row.matchnum<1||!Array.isArray(alliances)||![1,2].includes(alliances.length))continue;
   const ordered=[...alliances].sort((a,b)=>(a.color==='blue')-(b.color==='blue'));
   const partners=ordered.flatMap(a=>(a.teams||[]).map(t=>String(t.team?.name??'').trim().toUpperCase()));
   if(partners.length<1||partners.length>2||new Set(partners).size!==partners.length||partners.some(n=>!/^\d{1,6}[A-Z]{0,3}$/.test(n)))continue;
   const scores=ordered.map(a=>a.score);
   const valid=scores.every(n=>Number.isSafeInteger(n)&&n>=0)&&!(scores.length===2&&scores[1]!==0&&scores[1]!==scores[0]);
   const complete=row.scored===true||typeof row.scored==='string'&&/^\d{4}-\d{2}-\d{2}[T ]/.test(row.scored)&&Number.isFinite(Date.parse(row.scored))||[false,null,undefined,''].includes(row.scored)&&scores[0]>0;
   if(scoredOnly&&(!valid||!complete))continue;
   if(row.matchnum>=1000000||row.instance!=null&&(!Number.isSafeInteger(row.instance)||row.instance<0||row.instance>1000))continue;
   const num=(Math.max(1,row.instance??1)-1)*1000000+row.matchnum;
   result.push({program,phase,num,red:partners,blue:[],...fieldData,...(scoredOnly?{redScore:scores[0],blueScore:null,winner:null}:{})});
   continue;
  }
  if(scoredOnly&&!vexMatchIsScored(row))continue;
  const phase={1:'practice',2:'qual',3:'qf',4:'sf',5:'final',6:'r16'}[row.round];
  if(!phase)continue;
  // MatchNum is the game, Instance is the pairing. Use the same identity as TM
  // so a tied game and its replay never overwrite or hide one another.
  const pairing=['r16','qf','sf'].includes(phase);
  if(!Number.isSafeInteger(row.matchnum)||row.matchnum<1||pairing&&(!Number.isSafeInteger(row.instance)||row.instance<1||row.instance>=1000||row.matchnum>1000))continue;
  if(!pairing&&(row.matchnum>=1000000||row.instance!=null&&(!Number.isSafeInteger(row.instance)||row.instance<0||row.instance>1000)))continue;
  const num=pairing?(row.matchnum-1)*1000+row.instance:(Math.max(1,row.instance??1)-1)*1000000+row.matchnum;
  const red=row.alliances?.find(a=>a.color==='red'),blue=row.alliances?.find(a=>a.color==='blue');
  const teams=a=>(a?.teams||[]).map(t=>String(t.team?.name||'').trim().toUpperCase());
  const r=teams(red),b=teams(blue);
  if(!Number.isInteger(num)||num<1||!red||!blue||scoredOnly&&(!Number.isInteger(red.score)||red.score<0||!Number.isInteger(blue.score)||blue.score<0)||r.length!==(program==='vexu'?1:2)||b.length!==(program==='vexu'?1:2)||new Set([...r,...b]).size!==(program==='vexu'?2:4)||![...r,...b].every(n=>/^[A-Z0-9-]+$/.test(n)))continue;
  result.push({phase,num,red:r,blue:b,...fieldData,...(scoredOnly?{redScore:red.score,blueScore:blue.score}:{})});
 }
 return result;
}

export function mapVexTeams(rows){
 const seen=new Set();
 return rows.map(row=>{
  const number=String(row.number||'').trim().toUpperCase();
  if(!/^[A-Z0-9-]+$/.test(number)||seen.has(number))throw Error('VEX returned invalid or duplicate roster teams. No roster was imported.');
  seen.add(number);return {number,name:String(row.team_name||'').trim(),...(row.organization?{organization:String(row.organization).trim().slice(0,180)}:{})};
 });
}
