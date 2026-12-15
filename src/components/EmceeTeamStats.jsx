import React,{useEffect,useState} from 'react';
import {loadEmceeTeamStats,peekEmceeTeamStats,subscribeEmceeTeamStats} from '../emceeStats.js';
const value=n=>typeof n==='number'&&Number.isFinite(n)?Number.isInteger(n)?String(n):n.toFixed(1):'—';
function SeasonStats({eventId,number,code='',currentRecord,currentRank,currentStanding,load=loadEmceeTeamStats}) {
 const [state,setState]=useState(()=>{const data=peekEmceeTeamStats(eventId,number,{code});return data?{data}:{loading:true};}),[attempt,setAttempt]=useState(null);
 const requestKey=JSON.stringify([eventId,number,code]);
 useEffect(()=>{let live=true;const data=peekEmceeTeamStats(eventId,number,{code});setState(data?{data}:{loading:true});const unsubscribe=subscribeEmceeTeamStats(eventId,number,data=>{if(live)setState({data});},{code});load(eventId,number,{code,refresh:attempt?.key===requestKey}).then(data=>{if(live)setState({data});}).catch(error=>{if(live&&!data)setState({error:error.message});});return()=>{live=false;unsubscribe();};},[eventId,number,code,load,attempt]);
 const stats=state.data;
 const eventMetrics=[['Win points',currentStanding?.wp],['Auto points',currentStanding?.ap],['Strength of schedule',currentStanding?.sp]].filter(([,n])=>typeof n==='number'&&Number.isFinite(n));
 const cells=stats&&!stats.unavailable?[
  ['Qual record',stats.record?`${stats.record.wins}-${stats.record.losses}-${stats.record.ties}`:'—'],
  ['Qual win %',stats.winPercentage==null?'—':`${value(stats.winPercentage)}%`],
  ['Avg qual rank',value(stats.averageQualificationRank)],
  ['Best alliance score',value(stats.highestMatchScore)],
  ['Avg alliance score',value(stats.averageMatchScore)],
  ['Combined skills',value(stats.skills?.combined)],
  ['Driving best',value(stats.skills?.driving)],
  ['Autonomous best',value(stats.skills?.autonomous)],
  ['Events with results',value(stats.eventsPlayed)]
 ]:[];
 return <section aria-label={`Emcee season stats for ${number}`} className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/50 p-3 text-slate-900 dark:border-indigo-800 dark:bg-indigo-950/20 dark:text-slate-100">
  <div className="flex flex-wrap items-baseline justify-between gap-2"><h4 className="text-xs font-bold">Team &amp; season stats</h4><span className="text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">Emcee only</span></div>
  {(currentRank!=null||currentRecord)&&<p className="mt-1 text-xs font-semibold">This event: {currentRank!=null?`Rank ${currentRank}`:''}{currentRank!=null&&currentRecord?' · ':''}{currentRecord?`${currentRecord.w??0}-${currentRecord.l??0}-${currentRecord.t??0} W-L-T`:''}</p>}
  {eventMetrics.length>0&&<dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs">{eventMetrics.map(([label,n])=><div key={label}><dt className="inline">{label}: </dt><dd className="inline font-bold">{value(n)}</dd></div>)}</dl>}
  {state.loading&&<p role="status" className="mt-2 text-xs">Loading published VEX season stats…</p>}
  {state.error&&<div className="mt-2 text-xs"><p role="status">{state.error}</p><button type="button" onClick={()=>setAttempt(n=>({key:requestKey,count:(n?.count||0)+1}))} className="mt-1 min-h-11 rounded-lg border px-3 font-semibold">Retry season stats</button></div>}
  {stats?.unavailable&&<p className="mt-2 text-xs">{stats.message}</p>}
  {stats&&!stats.unavailable&&<>
   <p className="mt-2 text-xs font-semibold">{[stats.organization,stats.location].filter(Boolean).join(' · ')||'Organization and location not published.'}</p>
   {stats.grade&&<p className="mt-1 text-xs">{stats.grade}</p>}
   {stats.robotName&&<p className="mt-1 text-xs">Robot: {stats.robotName}</p>}
   <p className="mt-2 text-xs font-bold text-indigo-700 dark:text-indigo-300">Season: {stats.season.name||stats.season.id}</p>
   {stats.stale&&<p role="status" className="mt-1 text-xs text-amber-800 dark:text-amber-200">{stats.message}</p>}
   <dl className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">{cells.map(([label,text])=><div key={label} className="min-w-0 rounded-lg border border-indigo-100 bg-white p-2 dark:border-indigo-900 dark:bg-slate-900"><dt className="text-[10px] leading-tight text-slate-600 dark:text-slate-400">{label}</dt><dd className="mt-1 break-words text-sm font-bold tabular-nums">{text}</dd></div>)}</dl>
   <details className="mt-2 text-xs"><summary className="min-h-11 cursor-pointer py-3 font-semibold">Season awards ({stats.awards?.length||0})</summary>{stats.awards?.length?<ul className="space-y-2">{stats.awards.map((award,i)=><li key={i}><strong>{award.title}</strong>{award.event&&<span className="block text-slate-600 dark:text-slate-400">{award.event}</span>}</li>)}</ul>:<p>No season awards published.</p>}</details>
   <p className="text-[10px] text-slate-600 dark:text-slate-400">VEX Events API · Updated {new Date(stats.checkedAt).toLocaleString()} · Saved until you refresh.</p>
   <p className="mt-1 text-[10px] text-slate-600 dark:text-slate-400">Season data may lag TM. Scores are alliance totals; combined skills uses one event. — means unavailable.</p>
  </>}
 </section>;
}
export default function EmceeTeamStats({role,...props}) {return role==='emcee'?<SeasonStats {...props}/>:null;}
