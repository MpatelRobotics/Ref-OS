import SkillsQueueDisplay from './SkillsQueueDisplay.jsx';
import {skillsQueueCalls,activeSkillsCall,skillsCallLabel} from '../skillsQueueCalls.js';
import React,{useEffect,useRef,useState} from 'react';
import {loadSkillsQueue,updateSkillsQueue,readySkillsFields,configureSkillsField} from '../skillsQueue';
const defaultService={load:loadSkillsQueue,update:updateSkillsQueue,configure:configureSkillsField};
const button='min-h-11 rounded-xl border px-4 py-3 font-semibold disabled:opacity-50';
const statusNames={closed:'Not staffed',busy:'Busy',available:'Available',sent:'Team on the way'};
const actions={remove:'Field removed',configured:'Field configured',claim:'Joined field',available:'Field available',busy:'Field busy',release:'Field released',sent:'Team sent',not_sent:'Team not sent'};
export default function SkillsQueue({eventId,eventName,meName,canManage=false,members=[],onRefreshMembers,displayOnly=false,service=defaultService}) {
 const [board,setBoard]=useState({fields:[],activity:[]}),[mode,setMode]=useState(displayOnly?'display':'referee');
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[connected,setConnected]=useState(false),[loading,setLoading]=useState(true),[notice,setNotice]=useState(''),[clock,setClock]=useState(Date.now());
 const [removeKey,setRemoveKey]=useState('');
 const [automatic,setAutomatic]=useState(false),nextAutoAt=useRef(0),automaticTick=useRef(null);
 useEffect(()=>{if(mode!=='manager')setAutomatic(false);},[mode]);
 const [newField,setNewField]=useState(''),[newRef,setNewRef]=useState(''),[assignmentDraft,setAssignmentDraft]=useState({});
 const referees=members.filter(m=>['ref','admin'].includes(m.role));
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
 const ready=connected?readySkillsFields(board.fields,clock):[];
 const calls=skillsQueueCalls(board),lastCall=board.lastCall||calls[0];
 const openDisplay=()=>{const url=new URL(window.location.href);url.searchParams.set('event',eventId);url.searchParams.set('skillsDisplay','1');window.open(url.href,'_blank','noopener,noreferrer');};
 const closeDisplay=()=>{const url=new URL(window.location.href);url.searchParams.delete('skillsDisplay');window.history.replaceState(window.history.state,'',url);setMode('manager');};
 useEffect(()=>{
  const current=new Set(ready.map(f=>`${f.field_key}:${f.available_since}`));
  if(connected&&lastReady.current&&mode==='manager'&&soundOn&&document.visibilityState==='visible'&&[...current].some(key=>!lastReady.current.has(key)))chime();
  lastReady.current=connected?current:null;
 },[board,clock,connected,mode,soundOn]);
 const configure=async(row,referee)=>{
  if(flight.current)return;flight.current=true;++sequence.current;setBusy(true);setError('');
  try{await service.configure(eventId,row,meName,referee||null);setNotice(`Field saved · ${row.field_name}`);setNewField('');setNewRef('');await refresh();}
  catch(e){setError(e.message);}finally{flight.current=false;setBusy(false);}
 };
 const refOptions=<><option value="">Unassigned</option>{referees.map(m=><option key={m.user_id} value={m.user_id}>{m.name||'Referee'} · {m.user_id.slice(-6)}</option>)}</>;
 const act=async(row,action)=>{
  if(flight.current)return;flight.current=true;++sequence.current;setBusy(true);setError('');setNotice('');
  try{await service.update(eventId,row,action,meName);if(['sent','auto_sent'].includes(action))nextAutoAt.current=Date.now()+offset.current+15000;setNotice(`${['sent','auto_sent'].includes(action)?'Next team called':actions[action]} · ${row.field_name}`);if(action==='remove')setRemoveKey('');if(action==='available')setAvailableConfirmed(true);await refresh();}
  catch(e){if(action==='auto_sent'&&e.message.includes('15-second call interval'))await refresh();else{setError(e.message);setConnected(false);if(action==='auto_sent')setAutomatic(false);}}
  finally{flight.current=false;setBusy(false);}
 };
 automaticTick.current=()=>{
  const now=Date.now()+offset.current;setClock(now);
  const last=Date.parse(lastCall?.created_at)||0;
  if(mode!=='manager'||!connected||flight.current||document.visibilityState!=='visible'||!ready.length||now<Math.max(nextAutoAt.current,last+15000))return;
  nextAutoAt.current=now+15000;void act(ready[0],'auto_sent');
 };
 useEffect(()=>{if(!automatic)return;automaticTick.current();const timer=setInterval(()=>automaticTick.current(),1000);return()=>clearInterval(timer);},[automatic,eventId]);
 if(mode==='display')return <SkillsQueueDisplay eventName={eventName} connected={connected} loading={loading} call={lastCall} calls={calls} clock={clock} onClose={closeDisplay}/>;
 return <section className="mx-auto max-w-5xl space-y-5 p-4 pb-20" aria-label="Skills Queue">
  <header><h2 className="text-2xl font-bold">Skills Queue</h2><p className="text-slate-600 dark:text-slate-300">{eventName} · Shared across divisions and League sessions.</p><p className="mt-2 text-sm">Requires Ref-OS Cloud. Updates every 5 seconds while this tab is open. Keep this tab open to receive queue updates.</p></header>
  <div className="flex flex-wrap items-center gap-3">
   <div role="tablist" aria-label="Skills Queue sections" className="grid flex-1 grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800" onKeyDown={e=>{const keys=['ArrowLeft','ArrowRight','Home','End'];if(!keys.includes(e.key))return;e.preventDefault();const tabs=['referee','manager','display'],index=tabs.indexOf(mode);const target=e.key==='Home'?tabs[0]:e.key==='End'?tabs[2]:tabs[(index+(e.key==='ArrowRight'?1:2))%3];setMode(target);e.currentTarget.querySelector(`#skills-tab-${target}`)?.focus();}}>
    {[['referee','Field controls'],['manager','Manage skills line'],['display','Queue display']].map(([key,label])=><button key={key} id={`skills-tab-${key}`} type="button" role="tab" aria-selected={mode===key} aria-controls={`skills-panel-${key}`} tabIndex={mode===key?0:-1} className={`${button} border-transparent ${mode===key?'bg-indigo-700 text-white shadow-sm':'text-slate-700 dark:text-slate-200'}`} onClick={()=>setMode(key)}>{label}</button>)}
   </div><button className={button} disabled={busy} onClick={refresh}>Refresh</button>
  </div>
  <p role="status" className="text-sm">{loading?'Loading fields…':connected?'Connected to Ref-OS Cloud':'Connection unconfirmed — do not send a team until refreshed.'}{notice&&` · ${notice}`}</p>
  {error&&<p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-900">{error}</p>}
  <div role="tabpanel" id={`skills-panel-${mode}`} aria-labelledby={`skills-tab-${mode}`} className="space-y-5">
  {mode==='manager'&&<div className="space-y-2"><button type="button" className={button} aria-pressed={soundOn} onClick={toggleSound}>{soundOn?'Sound alerts on · Turn off':'Enable sound alerts'}</button><p className="text-sm">Plays a chime when a field becomes available. Keep this tab visible and your device sound on. Enabling plays a test chime.</p>{soundError&&<p role="alert">{soundError}</p>}</div>}
  {mode==='referee'&&canManage&&<details className="rounded-2xl border bg-white p-5 dark:bg-slate-800"><summary className="min-h-11 cursor-pointer text-lg font-bold">Manage skills fields</summary><p className="mb-3 text-sm">Create fields and optionally label each one with its assigned referee. Referees use the field toggle when ready for a team.</p><form className="space-y-3" onSubmit={e=>{e.preventDefault();configure({field_name:newField.trim()},newRef);}}><label className="block">New skills field name<input required maxLength={100} value={newField} onChange={e=>setNewField(e.target.value)} className="mt-1 block min-h-11 w-full rounded-xl border bg-transparent p-3" placeholder="e.g. Skills Field 1"/></label><label className="block">Referee (optional)<select aria-label="Referee (optional)" value={newRef} onChange={e=>setNewRef(e.target.value)} className="mt-1 block min-h-11 w-full rounded-xl border bg-white p-3 dark:bg-slate-800">{refOptions}</select></label><div className="flex flex-wrap gap-2"><button className={button} disabled={busy||!connected||!newField.trim()}>Add field</button>{onRefreshMembers&&<button type="button" className={button} onClick={onRefreshMembers}>Refresh referees</button>}</div></form></details>}
  {mode==='manager'&&<div className="space-y-4 rounded-2xl border-2 border-indigo-300 bg-white p-5 dark:bg-slate-800">
   <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-lg font-bold">Call the next team</h3><button className={button} onClick={openDisplay}>Open display in new tab</button></div>
   <p>Call the next team to the field available longest. The call appears on the queue display and marks that field busy.</p>
   <div className="rounded-xl border border-indigo-200 p-4 space-y-2"><button type="button" className={`${button} ${automatic?'bg-red-700':'bg-emerald-700'} text-white`} disabled={!automatic&&(busy||!connected)} aria-pressed={automatic} onClick={()=>{nextAutoAt.current=0;setAutomatic(value=>!value);}}>{automatic?'Stop automatic calling':'Start automatic calling'}</button><p className="text-sm">{automatic?'Automatic calling is on. One ready field is called every 15 seconds; it pauses when no fields are ready.':'Automatic calling sends one team to each ready field, with 15 seconds between calls.'} Keep this manager tab visible.</p></div>
   <button className={`${button} w-full bg-indigo-700 text-white text-xl`} disabled={busy||!connected||!ready.length||automatic} onClick={()=>ready[0]&&act(ready[0],'sent')}>Call next team{ready[0]?` → ${skillsCallLabel(ready[0].field_name)}`:''}</button>
   {connected&&activeSkillsCall(lastCall,clock)&&<p role="status" className="rounded-xl bg-emerald-50 p-4 text-lg font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">Now calling: {skillsCallLabel(lastCall.field_name)}</p>}
   <h3 className="text-lg font-bold">Next available fields</h3>
   {ready.length?<><p className="text-sm">Available longest first. Confirm the field you send a team to.</p><ol aria-label="Available skills fields" className="space-y-3">{ready.map((f,index)=><li key={f.field_key} aria-label={f.field_name} className={`rounded-xl border p-4 ${index===0?'border-indigo-400 bg-indigo-50 dark:bg-indigo-950/30':''}`}><div className="flex flex-wrap items-center gap-2"><h4 className="text-xl font-bold">{f.field_name}</h4>{index===0&&<span className="rounded-full border border-indigo-300 px-2 py-1 text-xs font-semibold">Next · available longest</span>}</div><p className="my-2 text-sm">Referee: {f.assigned_referee||'Unassigned'}</p><div className="flex flex-wrap gap-2"><button className={`${button} bg-indigo-700 text-white`} disabled={busy||!connected||automatic} onClick={()=>act(f,'sent')}>Call to this field</button><button className={button} disabled={busy||!connected||automatic} onClick={()=>act(f,'not_sent')}>Not sent · keep available</button></div></li>)}</ol></>:<p>{connected?'No fields are available. Wait for a referee to mark a field ready.':'Refresh to confirm which fields are available.'}</p>}
  </div>}
  {mode==='referee'&&<div><h3 className="mb-3 text-lg font-bold">All skills fields</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
   {[...board.fields].sort((a,b)=>a.field_name.localeCompare(b.field_name,undefined,{numeric:true,sensitivity:'base'})).map(f=>{const label=!connected?'Connection unconfirmed':f.status==='available'?'Available':'Busy';return <article key={f.field_key} className="space-y-3 rounded-2xl border bg-white p-4 dark:bg-slate-800"><h4 className="font-bold">{f.field_name}</h4><p className={label==='Available'?'font-semibold text-emerald-700 dark:text-emerald-300':'font-semibold'}>{label}</p><p className="text-sm">{f.assigned_referee?`Assigned: ${f.assigned_referee}`:'No referee assigned'}{f.team&&` · Team ${f.team} sent to this field`}</p><button type="button" role="switch" aria-label={`Available · ${f.field_name}`} aria-checked={f.status==='available'} className={`${button} ${f.status==='available'?'bg-emerald-700 text-white':''}`} disabled={busy||!connected||(availableConfirmed&&f.status==='available')} onClick={()=>act(f,f.status==='available'?'busy':'available')}>{f.status==='available'?'Available · On':'Available · Off'}</button>{canManage&&<div className="space-y-2"><label className="block text-sm">Assign referee · {f.field_name}<select aria-label={`Assign referee · ${f.field_name}`} value={assignmentDraft[f.field_key]??f.assigned_user_id??''} onChange={e=>setAssignmentDraft(v=>({...v,[f.field_key]:e.target.value}))} className="mt-1 block min-h-11 w-full rounded-xl border bg-white p-2 dark:bg-slate-800">{refOptions}</select></label><button className={button} disabled={busy||!connected} onClick={()=>configure(f,assignmentDraft[f.field_key]??f.assigned_user_id??'')}>Save assignment</button>{removeKey===f.field_key?<div role="group" aria-label={`Remove ${f.field_name}`} className="space-y-2 rounded-xl border border-red-300 p-3"><p>Remove {f.field_name} from the queue? Recent activity will be kept.</p><div className="flex flex-wrap gap-2"><button type="button" className={`${button} bg-red-700 text-white`} disabled={busy||!connected} onClick={()=>act(f,'remove')}>Confirm removal</button><button type="button" className={button} disabled={busy} onClick={()=>setRemoveKey('')}>Cancel</button></div></div>:<button type="button" className={`${button} text-red-700 dark:text-red-300`} disabled={busy||!connected} onClick={()=>setRemoveKey(f.field_key)}>Remove field</button>}</div>}</article>;})}
  </div>{!loading&&!board.fields.length&&<p>No fields yet. Ask an Admin to add the skills fields.</p>}</div>}
  </div>
  <details className="rounded-2xl border p-4"><summary className="min-h-11 cursor-pointer font-bold">Recent queue activity</summary><ul className="divide-y">{board.activity.map(a=><li key={a.id} className="py-3 text-sm">{a.field_name} · {actions[a.action]||a.action}{a.team&&` · ${a.team}`} · {a.submitted_by} · {new Date(a.created_at).toLocaleTimeString()}</li>)}</ul></details>
 </section>;
}
