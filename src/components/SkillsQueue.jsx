import React,{useEffect,useRef,useState} from 'react';
import {loadSkillsQueue,updateSkillsQueue,readySkillsFields} from '../skillsQueue';
const defaultService={load:loadSkillsQueue,update:updateSkillsQueue};
const button='min-h-11 rounded-xl border px-4 py-3 font-semibold disabled:opacity-50';
const statusNames={closed:'Not staffed',busy:'Busy',available:'Available',sent:'Team on the way'};
const actions={claim:'Joined field',available:'Field available',busy:'Field busy',release:'Field released',sent:'Team sent',not_sent:'Team not sent'};
export default function SkillsQueue({eventId,eventName,meName,canManage=false,service=defaultService}) {
 const [board,setBoard]=useState({fields:[],activity:[]}),[mode,setMode]=useState('referee'),[field,setField]=useState(''),[team,setTeam]=useState('');
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[connected,setConnected]=useState(false),[loading,setLoading]=useState(true),[notice,setNotice]=useState(''),[clock,setClock]=useState(Date.now());
 const [availableConfirmed,setAvailableConfirmed]=useState(false);
 useEffect(()=>{if(!availableConfirmed)return;const timer=setTimeout(()=>setAvailableConfirmed(false),3000);return()=>clearTimeout(timer);},[availableConfirmed]);
 const [soundOn,setSoundOn]=useState(false),[soundError,setSoundError]=useState('');
 const audio=useRef(null),lastReady=useRef(null);
 const chime=()=>{
  const context=audio.current;if(!context||context.state!=='running')return;
  [660,880].forEach((frequency,index)=>{const tone=context.createOscillator(),gain=context.createGain(),start=context.currentTime+index*0.15;tone.frequency.value=frequency;gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(0.12,start+0.015);gain.gain.exponentialRampToValueAtTime(0.001,start+0.25);tone.connect(gain);gain.connect(context.destination);tone.start(start);tone.stop(start+0.26);tone.onended=()=>{tone.disconnect();gain.disconnect();};});
 };
 const toggleSound=async()=>{
  if(soundOn){setSoundOn(false);return;}
  try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw new Error('Sound alerts are unavailable in this browser.');if(!audio.current)audio.current=new Context();await audio.current.resume();if(audio.current.state!=='running')throw new Error('Your browser blocked sound. Tap Enable sound again.');setSoundError('');setSoundOn(true);chime();}
  catch(e){setSoundOn(false);setSoundError(e.message);}
 };
 useEffect(()=>()=>{audio.current?.close().catch(()=>{});},[]);
 const flight=useRef(false),sequence=useRef(0),offset=useRef(0),live=useRef(true);
 const refresh=async()=>{
  const id=++sequence.current;
  try{const data=await service.load(eventId);if(live.current&&id===sequence.current){offset.current=Date.parse(data.serverTime)-Date.now();setBoard(data);setConnected(true);setClock(Date.now()+offset.current);setError('');}}
  catch(e){if(live.current&&id===sequence.current){setError(e.message);setConnected(false);}}
  finally{if(live.current)setLoading(false);}
 };
 useEffect(()=>{live.current=true;refresh();const timer=setInterval(()=>{setClock(Date.now()+offset.current);if(!flight.current&&document.visibilityState==='visible')refresh();},5000);return()=>{live.current=false;++sequence.current;clearInterval(timer);};},[eventId,service]);
 const mine=board.fields.find(f=>f.mine),ready=connected?readySkillsFields(board.fields,clock):[],next=ready[0];
 useEffect(()=>{if(!mine)return;const timer=setInterval(async()=>{if(flight.current||document.visibilityState!=='visible')return;try{await service.update(eventId,mine,'heartbeat',meName);}catch(e){setConnected(false);setError(e.message);}},20000);return()=>clearInterval(timer);},[eventId,mine?.field_key,meName,service]);
 useEffect(()=>{
  const current=new Set(ready.map(f=>`${f.field_key}:${f.available_since}`));
  if(connected&&lastReady.current&&mode==='manager'&&soundOn&&document.visibilityState==='visible'&&[...current].some(key=>!lastReady.current.has(key)))chime();
  lastReady.current=connected?current:null;
 },[board,clock,connected,mode,soundOn]);
 const act=async(row,action)=>{
  if(flight.current)return;flight.current=true;++sequence.current;setBusy(true);setError('');setNotice('');
  try{await service.update(eventId,row,action,meName,team.trim().toUpperCase());setNotice(`${actions[action]} · ${row.field_name}`);if(action==='sent')setTeam('');if(action==='available')setAvailableConfirmed(true);await refresh();}
  catch(e){setError(e.message);setConnected(false);}
  finally{flight.current=false;setBusy(false);}
 };
 return <section className="mx-auto max-w-5xl space-y-5 p-4 pb-20" aria-label="Skills Queue">
  <header><h2 className="text-2xl font-bold">Skills Queue</h2><p className="text-slate-600 dark:text-slate-300">{eventName} · Shared across divisions and League sessions.</p><p className="mt-2 text-sm">Requires Ref-OS Cloud. Updates every 5 seconds while this tab is open. Leave it open while staffing a field.</p></header>
  <div className="flex flex-wrap gap-2" role="group" aria-label="Queue workspace">
   <button className={button} aria-pressed={mode==='referee'} onClick={()=>setMode('referee')}>At a field</button>
   <button className={button} aria-pressed={mode==='manager'} onClick={()=>setMode('manager')}>Manage skills line</button>
   <button className={`${button} ml-auto`} disabled={busy} onClick={refresh}>Refresh</button>
  </div>
  {mode==='manager'&&<div className="space-y-2"><button type="button" className={button} aria-pressed={soundOn} onClick={toggleSound}>{soundOn?'Sound alerts on · Turn off':'Enable sound alerts'}</button><p className="text-sm">Plays a chime when a field becomes available. Keep this tab visible and your device sound on. Enabling plays a test chime.</p>{soundError&&<p role="alert">{soundError}</p>}</div>}
  <p role="status" className="text-sm">{loading?'Loading fields…':connected?'Connected to Ref-OS Cloud':'Connection unconfirmed — do not send a team until refreshed.'}{notice&&` · ${notice}`}</p>
  {error&&<p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-900">{error}</p>}
  {mode==='referee'&&<div className="space-y-3 rounded-2xl border bg-white p-5 dark:bg-slate-800">
   <h3 className="text-lg font-bold">My skills field</h3>
   {!mine?<form className="flex flex-wrap items-end gap-3" onSubmit={e=>{e.preventDefault();act({field_name:field.trim()},'claim');}}>
    <label className="flex-1 min-w-48">Field name<input required maxLength={100} list="skills-field-names" value={field} onChange={e=>setField(e.target.value)} placeholder="e.g. Skills Field 1" className="mt-1 block min-h-11 w-full rounded-xl border bg-transparent p-3"/></label>
    <datalist id="skills-field-names">{[...new Set([...board.fields.map(f=>f.field_name),'Skills Field 1','Skills Field 2','Skills Field 3'])].map(n=><option key={n} value={n}/>)}</datalist>
    <button className={button} disabled={busy||!connected||!field.trim()}>Join field</button>
   </form>:<>
    <p className="text-lg font-semibold">{mine.field_name} · {statusNames[mine.status]}</p>
    {mine.team&&<p className="rounded-xl border border-blue-300 bg-blue-50 p-3 text-blue-950">Team {mine.team} has been sent to your field.</p>}
    <div className="flex flex-wrap gap-2">
     <button className={`${button} bg-emerald-700 text-white`} disabled={busy||!connected||availableConfirmed} onClick={()=>act(mine,'available')}>{availableConfirmed?'Marked available ✓':'Field available'}</button>
     <button className={button} disabled={busy||!connected} onClick={()=>act(mine,'busy')}>{mine.status==='sent'?'Team arrived · field busy':'Field busy'}</button>
     <button className={button} disabled={busy||!connected} onClick={()=>act(mine,'release')}>Leave field</button>
    </div><p className="text-sm">Mark available only when ready for another team. After the run, mark available again.</p>
   </>}
  </div>}
  {mode==='manager'&&<div className="space-y-4 rounded-2xl border-2 border-indigo-300 bg-white p-5 dark:bg-slate-800">
   <h3 className="text-lg font-bold">Next available field</h3>
   {next?<><p className="text-2xl font-bold">{next.field_name}</p><p>Referee: {next.referee}. Available longest; next team goes here.</p>
    <label className="block">Team number<input maxLength={30} value={team} onChange={e=>setTeam(e.target.value.toUpperCase())} placeholder="Team being sent" className="mt-1 block min-h-11 w-full rounded-xl border bg-transparent p-3"/></label>
    <div className="flex flex-wrap gap-2"><button className={`${button} bg-indigo-700 text-white`} disabled={busy||!team.trim()} onClick={()=>act(next,'sent')}>Team sent</button><button className={button} disabled={busy} onClick={()=>act(next,'not_sent')}>Not sent · keep available</button></div>
   </>:<p>{connected?'No fields are available. Wait for a referee to mark a field ready.':'Refresh to confirm which fields are available.'}</p>}
  </div>}
  <div><h3 className="mb-3 text-lg font-bold">All skills fields</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
   {board.fields.map(f=>{const stale=clock-Date.parse(f.heartbeat)>=90000;const label=f.status==='closed'?'Not staffed':!connected||stale?'Connection unconfirmed':statusNames[f.status];return <article key={f.field_key} className="space-y-2 rounded-2xl border bg-white p-4 dark:bg-slate-800"><h4 className="font-bold">{f.field_name}</h4><p className={label==='Available'?'font-semibold text-emerald-700 dark:text-emerald-300':'font-semibold'}>{label}</p><p className="text-sm">{f.referee||'No referee assigned'}{f.team&&` · Team ${f.team}`}</p>{canManage&&!f.mine&&f.status!=='closed'&&<button className={button} disabled={busy||!connected} onClick={()=>act(f,'release')}>Release field</button>}</article>;})}
  </div>{!loading&&!board.fields.length&&<p>No fields yet. A referee can join a skills field to add it.</p>}</div>
  <details className="rounded-2xl border p-4"><summary className="min-h-11 cursor-pointer font-bold">Recent queue activity</summary><ul className="divide-y">{board.activity.map(a=><li key={a.id} className="py-3 text-sm">{a.field_name} · {actions[a.action]||a.action}{a.team&&` · ${a.team}`} · {a.submitted_by} · {new Date(a.created_at).toLocaleTimeString()}</li>)}</ul></details>
 </section>;
}
