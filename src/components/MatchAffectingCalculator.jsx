import React,{useState} from 'react';
import {calculateSg10Match,sg10InteractionPoints} from '../matchAffecting.js';

export default function MatchAffectingCalculator({match}) {
 const [scores,setScores]=useState({red:'',blue:''});
 const [counts,setCounts]=useState({});
 const inputClass='w-full min-h-11 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-2 text-base';
 const robots=['red','blue'].flatMap(color=>(match[color]||[]).map(team=>({color,team,key:`${color}:${team}`})));
 const interactions=robot=>counts[robot.key]||[{pins:'0',kind:'neutral'}];
 const setInteraction=(robot,index,value)=>setCounts(old=>({...old,[robot.key]:interactions(robot).map((n,i)=>i===index?{...n,...value}:n)}));
 const validCount=value=>/^\d+$/.test(value)&&Number.isSafeInteger(Number(value));
 const valid=scores.red!==''&&scores.blue!==''&&Object.values(scores).every(validCount)&&robots.every(robot=>interactions(robot).every(i=>validCount(i.pins)));
 const elimination=['r16','qf','sf','final'].includes(match.phase);
 const result=valid?calculateSg10Match({redScore:Number(scores.red),blueScore:Number(scores.blue),elimination,robots:robots.map(robot=>({...robot,interactions:interactions(robot).map(i=>({...i,pins:Number(i.pins)}))}))}):null;
 const outcome=value=>value===0?'Tie':value>0?'Red wins':'Blue wins';
 return <details className="mb-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-3">
  <summary className="min-h-11 cursor-pointer py-3 text-sm font-bold">Match affecting calculator - SG10</summary>
  <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">Temporary scores only. Count previously Placed pins removed from neutral goals, regardless of color or who scored them. Enter each independent interaction separately. 1-3 pins = 10 points each; 4+ pins = 50 points per interaction.</p>
  <p className="mb-3 text-sm font-semibold">{elimination?'Elimination: stack point values across the alliance.':"Qualification: stack each robot's point values separately; never combine partners."}</p>
  <div className="grid gap-3 sm:grid-cols-2">{['red','blue'].map(color=><section key={color} className="rounded-lg border p-3 space-y-3" aria-label={`${color} calculator`}>
   <h3 className={`font-bold ${color==='red'?'text-red-700 dark:text-red-300':'text-blue-700 dark:text-blue-300'}`}>{color==='red'?'Red':'Blue'} alliance</h3>
   <label className="block text-sm font-semibold">{color==='red'?'Red':'Blue'} unsaved score<input type="number" inputMode="numeric" min="0" step="1" className={inputClass} value={scores[color]} onChange={e=>setScores(old=>({...old,[color]:e.target.value}))}/></label>
   {robots.filter(r=>r.color===color).map(robot=><fieldset key={robot.key} className="space-y-2"><legend className="font-mono font-bold">{robot.team}</legend>
    {interactions(robot).map((interaction,index)=><div key={index} className="rounded-lg border p-2 space-y-2">
     <label className="block text-sm">Interaction {index+1} category<select aria-label={`${robot.team} interaction ${index+1} category`} className={inputClass} value={interaction.kind} onChange={e=>setInteraction(robot,index,{kind:e.target.value})}><option value="neutral">Previously Placed pins - neutral goal</option><option value="own_goal">Own alliance-colored goal - excluded</option><option value="failed_attempt">Unsuccessful scoring attempt - excluded</option></select></label>
     <div className="flex items-end gap-2"><label className="flex-1 text-sm">Pins removed<input aria-label={`${robot.team} pins interaction ${index+1}`} type="number" inputMode="numeric" min="0" step="1" value={interaction.pins} className={inputClass} onChange={e=>setInteraction(robot,index,{pins:e.target.value})}/></label><span className="pb-3 text-sm whitespace-nowrap">{validCount(interaction.pins)?sg10InteractionPoints({...interaction,pins:Number(interaction.pins)}):'-'} pts</span>{index>0&&<button type="button" className="min-h-11 px-2 text-sm" aria-label={`Remove ${robot.team} interaction ${index+1}`} onClick={()=>setCounts(old=>({...old,[robot.key]:interactions(robot).filter((_,i)=>i!==index)}))}>Remove</button>}</div>
     {interaction.kind==='failed_attempt'&&<p className="text-xs">Exclude only the newly attempted objects. If pins already on the goal were also removed, add them as a separate neutral-goal entry.</p>}
    </div>)}
    <button type="button" className="min-h-11 rounded-lg border px-3 text-sm" onClick={()=>setCounts(old=>({...old,[robot.key]:[...interactions(robot),{pins:'0',kind:'neutral'}]}))}>+ Interaction - {robot.team}</button>
   </fieldset>)}
  </section>)}</div>
  <div role="status" className="mt-3 rounded-lg border p-3" aria-live="polite">{result?<>
   <p className="text-lg font-bold">{result.review?'Head Referee review needed':result.affecting?'Match affecting':'Not match affecting'}</p>
   {elimination?<>
    <p>Red: {result.redAffecting?'Match affecting':'Not match affecting'} - Blue: {result.blueAffecting?'Match affecting':'Not match affecting'}</p>
    <p className="mt-2 text-sm">Original: {scores.red} - {scores.blue} ({outcome(result.before)}). SG10 check: {result.redCheck} - {result.blueCheck} ({outcome(result.after)}).</p>
    <p className="text-sm">SG10 point values: Red {result.redPoints} - Blue {result.bluePoints}. Both alliances evaluated together.</p>
    {result.simultaneousTie&&<p className="mt-2 font-semibold">Simulated tie after both alliances' violations: both offending alliances are match affecting (Q&amp;A 3233).</p>}
   </>:<div className="space-y-2">{result.robots.map(robot=><div key={robot.key} className="mt-2 text-sm">
    <p className="font-semibold">{robot.team}: {robot.points} points - {robot.review?'Review opposing robot checks':robot.affecting?'Match affecting':'Not match affecting'}</p>
    {robot.points>0&&robot.checks.map(check=><p key={check.opponent}>Against {check.opponent}: {check.redCheck} - {check.blueCheck} ({outcome(check.after)}); {robot.review?'comparison only - Head Referee review':check.affecting?'match affecting':'not match affecting'}.</p>)}
   </div>)}{result.review&&<p>Both alliances have SG10 violations in this qualification match. These Q&amp;As do not explicitly resolve how the independent robot checks interact across alliances. Review the comparisons with the Head Referee; partners have not been combined.</p>}</div>}

  </>: 'Enter both scores and valid whole pin counts to calculate.'}</div>
  <details className="mt-3 text-sm"><summary className="cursor-pointer min-h-11 py-3">SG10 Q&amp;A guidance</summary><ul className="list-disc pl-5 space-y-2">
   <li>3250: A failed placement alone is excluded. Pins already on the neutral goal that were knocked off still count.</li>
   <li>3249: Removal from your own alliance-colored goal is allowed, regardless of pin color.</li>
   <li>3244: Value interactions separately, then stack points per robot in qualifications or per alliance in eliminations.</li>
   <li>3233: Evaluate both sides together. An elimination result changed to a simulated tie flags both offending alliances.</li>
   <li>3232: Attribute neutral-goal removal to the offending robot, regardless of pin color or who placed it.</li>
  </ul><p className="mt-2">Official answers: {[3250,3249,3244,3233,3232].map(id=><a className="underline mr-3" key={id} href={`https://events.vex.com/V5RC/2026-2027/QA/${id}`} target="_blank" rel="noreferrer">{id}</a>)}</p></details>
  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Head Referee decision aid for SG10 neutral-goal pin removal. Check values are not actual score deductions. Nothing here saves scores or creates a violation. Not match affecting does not rule out a Major Violation for intentional, strategic, egregious or repeated conduct.</p>
  <button type="button" className="mt-2 min-h-11 rounded-lg border px-3 text-sm" onClick={()=>{setScores({red:'',blue:''});setCounts({});}}>Clear calculator</button>
 </details>;
}
