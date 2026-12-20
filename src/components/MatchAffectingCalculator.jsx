import React,{useState} from 'react';
import {calculateMatchAffecting,pinInteractionPoints} from '../matchAffecting.js';

export default function MatchAffectingCalculator({match}) {
 const [scores,setScores]=useState({red:'',blue:''});
 const [counts,setCounts]=useState({});
 const inputClass='w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-2 text-base';
 const robots=['red','blue'].flatMap(color=>(match[color]||[]).map(team=>({color,team,key:`${color}:${team}`})));
 const interactions=robot=>counts[robot.key]||['0'];
 const setInteraction=(robot,index,value)=>setCounts(old=>({...old,[robot.key]:interactions(robot).map((n,i)=>i===index?value:n)}));
 const validCount=value=>/^\d+$/.test(value)&&Number.isSafeInteger(Number(value));
 const valid=scores.red!==''&&scores.blue!==''&&Object.values(scores).every(validCount)&&robots.every(robot=>interactions(robot).every(validCount));
 const result=valid?calculateMatchAffecting(Number(scores.red),Number(scores.blue),robots.filter(r=>r.color==='red').flatMap(r=>interactions(r).map(Number)),robots.filter(r=>r.color==='blue').flatMap(r=>interactions(r).map(Number))):null;
 const outcome=value=>value===0?'Tie':value>0?'Red wins':'Blue wins';
 return <details className="mb-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
  <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold">Match affecting calculator · SG10</summary>
  <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">Temporary scores only. Enter pins removed by each offending robot, separately for each interaction. 1–3 pins = 10 points each; 4+ pins = 50 points per interaction.</p>
  <div className="grid gap-3 sm:grid-cols-2">{['red','blue'].map(color=><section key={color} className="rounded-lg border p-3 space-y-3" aria-label={`${color} calculator`}>
   <h3 className={`font-bold ${color==='red'?'text-red-700 dark:text-red-300':'text-blue-700 dark:text-blue-300'}`}>{color==='red'?'Red':'Blue'} alliance</h3>
   <label className="block text-sm font-semibold">{color==='red'?'Red':'Blue'} unsaved score<input type="number" inputMode="numeric" min="0" step="1" className={inputClass} value={scores[color]} onChange={e=>setScores(old=>({...old,[color]:e.target.value}))}/></label>
   {robots.filter(r=>r.color===color).map(robot=><fieldset key={robot.key} className="space-y-2"><legend className="font-mono font-bold">{robot.team}</legend>
    {interactions(robot).map((count,index)=><div key={index} className="flex items-end gap-2"><label className="flex-1 text-sm">Pins removed · interaction {index+1}<input aria-label={`${robot.team} pins interaction ${index+1}`} type="number" inputMode="numeric" min="0" step="1" value={count} className={inputClass} onChange={e=>setInteraction(robot,index,e.target.value)}/></label><span className="pb-3 text-sm whitespace-nowrap">{validCount(count)?pinInteractionPoints(Number(count)):'—'} pts</span>{index>0&&<button type="button" className="min-h-11 px-2 text-sm" aria-label={`Remove ${robot.team} interaction ${index+1}`} onClick={()=>setCounts(old=>({...old,[robot.key]:interactions(robot).filter((_,i)=>i!==index)}))}>Remove</button>}</div>)}
    <button type="button" className="min-h-11 rounded-lg border px-3 text-sm" onClick={()=>setCounts(old=>({...old,[robot.key]:[...interactions(robot),'0']}))}>+ Interaction · {robot.team}</button>
   </fieldset>)}
  </section>)}</div>
  <div role="status" className="mt-3 rounded-lg border p-3" aria-live="polite">{result?<>
   <p className="text-lg font-bold">{result.affecting?'Match affecting':'Not match affecting'}</p>
   <p>Red: {result.redAffecting?'Match affecting':'Not match affecting'} · Blue: {result.blueAffecting?'Match affecting':'Not match affecting'}</p>
   <p className="mt-2 text-sm">Original: {scores.red} – {scores.blue} ({outcome(result.before)}). SG10 check: {result.redCheck} – {result.blueCheck} ({outcome(result.after)}).</p>
   <p className="text-sm">SG10 point values: Red {result.redPoints} · Blue {result.bluePoints}. Both alliances evaluated together.</p>
  </>: 'Enter both scores and valid whole pin counts to calculate.'}</div>
  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Head Referee decision aid for SG10 neutral-goal pin removal. Check values are not actual score deductions. Nothing here saves scores or creates a violation.</p>
  <button type="button" className="mt-2 min-h-11 rounded-lg border px-3 text-sm" onClick={()=>{setScores({red:'',blue:''});setCounts({});}}>Clear calculator</button>
 </details>;
}
