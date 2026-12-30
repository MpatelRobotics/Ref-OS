import SkillsClosingNotice from './SkillsClosingNotice.jsx';
import {localSkillsClosingTime,skillsClosingTimeToUTC} from '../skillsQueueClosing.js';
import SkillsQueueDisplay from './SkillsQueueDisplay.jsx';
import {skillsQueueCalls,activeSkillsCall,skillsCallLabel,skillsCallCountdown,formatSkillsCallCountdown} from '../skillsQueueCalls.js';
import React,{useEffect,useRef,useState} from 'react';
import {loadSkillsQueue,updateSkillsQueue,readySkillsFields,configureSkillsField,setSkillsQueueAutomatic,setSkillsQueueClosing,setSkillsQueueInterval} from '../skillsQueue';
const defaultService={load:loadSkillsQueue,update:updateSkillsQueue,configure:configureSkillsField,setAutomatic:setSkillsQueueAutomatic,setClosing:setSkillsQueueClosing,setInterval:setSkillsQueueInterval};
const button='min-h-11 rounded-xl border px-4 py-3 font-semibold disabled:opacity-50';
const statusNames={closed:'Not staffed',busy:'Busy',available:'Available',sent:'Team on the way'};
const actions={remove:'Field removed',configured:'Field configured',claim:'Joined field',available:'Field available',busy:'Field busy',release:'Field released',sent:'Team sent',not_sent:'Team not sent'};
export default function SkillsQueue({eventId,eventName,meName,canManage=false,members=[],onRefreshMembers,displayOnly=false,lockedDisplay=false,onExitDisplay,eventTimezone=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC',service=defaultService}) {
 const [board,setBoard]=useState({fields:[],activity:[]}),[mode,setMode]=useState(displayOnly?'display':'referee');
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[connected,setConnected]=useState(false),[loading,setLoading]=useState(true),[notice,setNotice]=useState(''),[clock,setClock]=useState(Date.now());
 const [removeKey,setRemoveKey]=useState('');
 const automatic=board.automaticCalling===true;
 const intervalSeconds=board.automaticIntervalSeconds??8;
 const [intervalDraft,setIntervalDraft]=useState('8'),[intervalDirty,setIntervalDirty]=useState(false);
 useEffect(()=>{if(!intervalDirty)setIntervalDraft(String(intervalSeconds));},[intervalSeconds,intervalDirty]);
 const [closingAt,setClosingAt]=useState(''),[closingDirty,setClosingDirty]=useState(false);
 useEffect(()=>{if(!closingDirty)setClosingAt(board.closingNotice?.closesAt?localSkillsClosingTime(board.closingNotice.closesAt,eventTimezone):'');},[board.closingNotice?.closesAt,eventTimezone,closingDirty]);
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
  const id=++sequence.current,start=Date.now();
  try{const data=await service.load(eventId);if(live.current&&id===sequence.current){offset.current=Date.parse(data.serverTime)+(Date.now()-start)/2-Date.now();setBoard(data);setConnected(true);setClock(Date.now()+offset.current);setError('');}}
  catch(e){if(live.current&&id===sequence.current){setError(e.message);setConnected(false);}}
  finally{if(live.current)setLoading(false);}
 };
 useEffect(()=>{live.current=true;refresh();const clockTimer=setInterval(()=>setClock(Date.now()+offset.current),1000);const timer=setInterval(()=>{if(!flight.current)refresh();},automatic?1000:5000);return()=>{live.current=false;++sequence.current;clearInterval(timer);clearInterval(clockTimer);};},[eventId,service,automatic]);
 const ready=connected?readySkillsFields(board.fields,clock):[];
 const calls=skillsQueueCalls(board),lastCall=board.lastCall||calls[0];
 const nextCallSeconds=skillsCallCountdown(board.nextCallAt,clock);
 const nextCallTime=formatSkillsCallCountdown(nextCallSeconds??0);
 const openDisplay=()=>{const url=new URL(window.location.href);url.searchParams.set('event',eventId);url.searchParams.set('skillsDisplay','1');window.open(url.href,'_blank','noopener,noreferrer');};
 const closeDisplay=()=>{if(lockedDisplay){onExitDisplay?.();return;}const url=new URL(window.location.href);url.searchParams.delete('skillsDisplay');window.history.replaceState(window.history.state,'',url);setMode('manager');};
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
  try{await service.update(eventId,row,action,meName);setNotice(`${['sent','auto_sent'].includes(action)?'Next team called':actions[action]} · ${row.field_name}`);if(action==='remove')setRemoveKey('');if(action==='available')setAvailableConfirmed(true);await refresh();}
  catch(e){if(action==='auto_sent'&&e.message.includes('call interval'))await refresh();else{setError(e.message);setConnected(false);}}
  finally{flight.current=false;setBusy(false);}
 };
 const toggleAutomatic=async()=>{
  if(flight.current)return;flight.current=true;++sequence.current;setBusy(true);setError('');
  try{await service.setAutomatic(eventId,!automatic,meName);setNotice(automatic?'Automatic calling stopped':'Automatic calling started');await refresh();}
  catch(e){setError(e.message);}finally{flight.current=false;setBusy(false);}
 };
 const saveInterval=async e=>{
  e.preventDefault();
  const seconds=Number(intervalDraft);
  if(!Number.isInteger(seconds)||seconds<3||seconds>300){setError('Choose a whole number of seconds from 3 to 300.');return;}
  if(flight.current)return;flight.current=true;++sequence.current;setBusy(true);setError('');
  try{await service.setInterval(eventId,seconds);await refresh();setIntervalDirty(false);setNotice('Automatic calling interval saved for all divisions');}
  catch(e){setError(e.message);}finally{flight.current=false;setBusy(false);}
 };
 const saveClosing=async(clear=false)=>{
  if(flight.current)return;flight.current=true;++sequence.current;setBusy(true);setError('');
  try{const timestamp=clear?null:skillsClosingTimeToUTC(closingAt,eventTimezone);await service.setClosing(eventId,timestamp,eventTimezone);await refresh();setClosingDirty(false);setNotice(clear?'Skills closing notice removed':'Skills closing notice saved');}
  catch(e){setError(e.message);}finally{flight.current=false;setBusy(false);}
 };
 if(mode==='display')return <SkillsQueueDisplay eventName={eventName} connected={connected} loading={loading} call={lastCall} automaticCalling={automatic} nextCallAt={board.nextCallAt} closingNotice={board.closingNotice} clock={clock} onClose={closeDisplay} onOpenDisplay={openDisplay} exitLabel={lockedDisplay?"Sign out":"Exit display"}/>;
 return <section className="mx-auto max-w-5xl space-y-5 p-4 pb-20" aria-label="Skills Queue">
  <header><h2 className="text-2xl font-bold">Skills Queue</h2><p className="text-slate-600 dark:text-slate-300">{eventName} · Shared across divisions and League sessions.</p><p className="mt-2 text-sm">Requires Ref-OS Cloud. Updates every second during automatic calling, otherwise every 5 seconds. Keep this tab open to receive queue updates.</p></header>
  <div className="flex flex-wrap items-center gap-3">
   <div role="tablist" aria-label="Skills Queue sections" className="grid w-full min-w-0 basis-full grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 sm:w-auto sm:flex-1 sm:basis-auto" onKeyDown={e=>{const keys=['ArrowLeft','ArrowRight','Home','End'];if(!keys.includes(e.key))return;e.preventDefault();const tabs=['referee','manager','display'],index=tabs.indexOf(mode);const target=e.key==='Home'?tabs[0]:e.key==='End'?tabs[2]:tabs[(index+(e.key==='ArrowRight'?1:2))%3];setMode(target);e.currentTarget.querySelector(`#skills-tab-${target}`)?.focus();}}>
    {[['referee','Field controls'],['manager','Manage skills line'],['display','Queue display']].map(([key,label])=><button key={key} id={`skills-tab-${key}`} type="button" role="tab" aria-selected={mode===key} aria-controls={`skills-panel-${key}`} tabIndex={mode===key?0:-1} className={`min-h-11 min-w-0 rounded-lg border border-transparent px-2 py-2 text-sm font-semibold ${mode===key?'bg-indigo-700 text-white shadow-sm':'text-slate-700 dark:text-slate-200'}`} onClick={()=>setMode(key)}>{label}</button>)}
   </div><button className={button} onClick={openDisplay}>Open display in new tab</button><button className={button} disabled={busy} onClick={refresh}>Refresh</button>
  </div>
  <p role="status" className="text-sm">{loading?'Loading fields…':connected?'Connected to Ref-OS Cloud':'Connection unconfirmed — do not send a team until refreshed.'}{notice&&` · ${notice}`}</p>
  {connected&&<SkillsClosingNotice value={board.closingNotice} clock={clock}/>}
  {error&&<p role="alert" className="rounded-xl border border-red-300 bg-red-50 p-3 text-red-900">{error}</p>}
  <div role="tabpanel" id={`skills-panel-${mode}`} aria-labelledby={`skills-tab-${mode}`} className="space-y-5">
  {mode==='manager'&&<div className="flex flex-wrap items-center gap-3"><button type="button" className={button} aria-pressed={soundOn} onClick={toggleSound}>{soundOn?'Sound alerts on · Turn off':'Enable sound alerts'}</button><p className="text-sm">Chime when a field is ready.</p>{soundError&&<p role="alert">{soundError}</p>}</div>}
  {mode==='referee'&&canManage&&<details className="rounded-2xl border bg-white p-5 dark:bg-slate-800"><summary className="min-h-11 cursor-pointer text-lg font-bold">Manage skills fields</summary><p className="mb-3 text-sm">Create fields and optionally label each one with its assigned referee. Referees use the field toggle when ready for a team.</p><form className="space-y-3" onSubmit={e=>{e.preventDefault();configure({field_name:newField.trim()},newRef);}}><label className="block">New skills field name<input required maxLength={100} value={newField} onChange={e=>setNewField(e.target.value)} className="mt-1 block min-h-11 w-full rounded-xl border bg-transparent p-3" placeholder="e.g. Skills Field 1"/></label><label className="block">Referee (optional)<select aria-label="Referee (optional)" value={newRef} onChange={e=>setNewRef(e.target.value)} className="mt-1 block min-h-11 w-full rounded-xl border bg-white p-3 dark:bg-slate-800">{refOptions}</select></label><div className="flex flex-wrap gap-2"><button className={button} disabled={busy||!connected||!newField.trim()}>Add field</button>{onRefreshMembers&&<button type="button" className={button} onClick={onRefreshMembers}>Refresh referees</button>}</div></form></details>}
  {mode==='manager'&&<div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
   <div className="flex items-center justify-between gap-3"><h3 className="text-lg font-bold">Skills line</h3><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${automatic?'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200':'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200'}`}>{automatic?`Auto - every ${intervalSeconds}s`:'Manual'}</span></div>
   <div className={`grid gap-2 ${automatic?'':'sm:grid-cols-2'}`}>
    {!automatic&&<button className="min-h-11 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50" disabled={busy||!connected||!ready.length} onClick={()=>ready[0]&&act(ready[0],'sent')}>Call next team{ready[0]?` \u2192 ${skillsCallLabel(ready[0].field_name)}`:''}</button>}
    <button type="button" role="switch" aria-label="Automatic calling" aria-checked={automatic} disabled={!automatic&&(busy||!connected)} onClick={toggleAutomatic} className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-50 dark:border-slate-600"><span>Automatic calling</span><span aria-hidden="true" className="flex items-center gap-2"><span className="text-xs text-slate-500 dark:text-slate-400">{automatic?'On':'Off'}</span><span className={`relative inline-block h-6 w-11 shrink-0 rounded-full transition-colors ${automatic?'bg-emerald-700':'bg-slate-300 dark:bg-slate-600'}`}><span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform ${automatic?'translate-x-5':'translate-x-0'}`}/></span></span></button>
   </div>
   <p className="text-xs text-slate-500 dark:text-slate-400">{automatic?`Calls ready fields every ${intervalSeconds} seconds, even when minimized.`:'Oldest ready field first. Auto calling continues when minimized.'}</p>
   {canManage&&<form onSubmit={saveInterval} className="flex flex-wrap items-end gap-2"><label className="text-sm font-semibold">Seconds between calls<input aria-label="Seconds between calls" type="number" min="3" max="300" step="1" required value={intervalDraft} onChange={e=>{setIntervalDraft(e.target.value);setIntervalDirty(true);}} disabled={busy||!connected} className="mt-1 block min-h-11 w-28 rounded-lg border bg-transparent px-3"/></label><button className="min-h-11 rounded-lg border px-3 text-sm font-semibold disabled:opacity-50" disabled={busy||!connected||!intervalDirty}>Save interval</button><p className="w-full text-xs text-slate-500 dark:text-slate-400">3 to 300 seconds. Shared across all divisions; changes apply while automatic calling is on.</p></form>}
   {connected&&activeSkillsCall(lastCall,clock)&&<p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">Now calling: {skillsCallLabel(lastCall.field_name)}</p>}
   <div><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-bold">Next available fields</h3>{automatic&&connected&&ready.length>0&&nextCallSeconds!==null&&<p role="timer" aria-label="Time until next field call" aria-live="off" className="rounded-lg bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-900 dark:bg-indigo-950 dark:text-indigo-100">{nextCallSeconds>0?<>Next field call in <span className="font-mono tabular-nums">{nextCallTime}</span></>:'Calling next field...'}</p>}</div>
   {ready.length?<ol aria-label="Available skills fields" className="grid gap-2 sm:grid-cols-2">{ready.map((f,index)=><li key={f.field_key} aria-label={f.field_name} className={`space-y-2 rounded-lg border p-3 ${index===0?'border-indigo-300 bg-indigo-50 dark:border-indigo-600 dark:bg-indigo-950/30':'border-slate-200 dark:border-slate-700'}`}><div className="flex flex-wrap items-center gap-2"><h4 className="font-bold">{f.field_name}</h4>{index===0&&<span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">Next</span>}</div>{f.assigned_referee&&<p className="text-xs text-slate-500 dark:text-slate-400">{f.assigned_referee}</p>}<div className="flex flex-wrap gap-2"><button className="min-h-11 rounded-lg bg-indigo-700 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" disabled={busy||!connected||automatic} onClick={()=>act(f,'sent')}>Call to this field</button><button className="min-h-11 rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-50" aria-label={"Not sent \u00b7 keep available"} disabled={busy||!connected||automatic} onClick={()=>act(f,'not_sent')}>Keep available</button></div></li>)}</ol>:<p className="rounded-lg bg-slate-50 px-3 py-4 text-sm text-slate-500 dark:bg-slate-900 dark:text-slate-400">{connected?'Waiting for a field to be ready.':'Refresh to check available fields.'}</p>}
   </div>
   {canManage&&<details className="border-t border-slate-200 pt-3 dark:border-slate-700"><summary className="min-h-11 cursor-pointer font-bold">Skills closing notice</summary><form className="mt-3 space-y-3" onSubmit={e=>{e.preventDefault();saveClosing();}}><label className="block text-sm font-semibold">Stop accepting new teams at<input aria-label="Stop accepting new teams at" type="datetime-local" required disabled={busy||!connected} value={closingAt} onChange={e=>{setClosingAt(e.target.value);setClosingDirty(true);}} className="mt-1 block min-h-11 w-full rounded-xl border bg-transparent p-3"/></label><p className="text-sm">Time zone: {eventTimezone}. This notice is shared across divisions and shown on the queue display. Teams already in line can still be called.</p><div className="flex flex-wrap gap-2"><button className={button} disabled={busy||!connected||!closingAt}>Save closing notice</button>{board.closingNotice&&<button type="button" className={button} disabled={busy||!connected} onClick={()=>saveClosing(true)}>Remove closing notice</button>}</div></form></details>}
  </div>}
  {mode==='referee'&&<div><h3 className="mb-3 text-lg font-bold">All skills fields</h3><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
   {[...board.fields].sort((a,b)=>a.field_name.localeCompare(b.field_name,undefined,{numeric:true,sensitivity:'base'})).map(f=>{const label=!connected?'Connection unconfirmed':f.status==='available'?'Available':'Busy';return <article key={f.field_key} className="space-y-3 rounded-2xl border bg-white p-4 dark:bg-slate-800"><h4 className="font-bold">{f.field_name}</h4><p className={label==='Available'?'font-semibold text-emerald-700 dark:text-emerald-300':'font-semibold'}>{label}</p><p className="text-sm">{f.assigned_referee?`Assigned: ${f.assigned_referee}`:'No referee assigned'}{f.team&&` · Team ${f.team} sent to this field`}</p><button type="button" role="switch" aria-label={`Available · ${f.field_name}`} aria-checked={f.status==='available'} className={`${button} ${f.status==='available'?'bg-emerald-700 text-white':''}`} disabled={busy||!connected||(availableConfirmed&&f.status==='available')} onClick={()=>act(f,f.status==='available'?'busy':'available')}>{f.status==='available'?'Available · On':'Available · Off'}</button>{canManage&&<div className="space-y-2"><label className="block text-sm">Assign referee · {f.field_name}<select aria-label={`Assign referee · ${f.field_name}`} value={assignmentDraft[f.field_key]??f.assigned_user_id??''} onChange={e=>setAssignmentDraft(v=>({...v,[f.field_key]:e.target.value}))} className="mt-1 block min-h-11 w-full rounded-xl border bg-white p-2 dark:bg-slate-800">{refOptions}</select></label><button className={button} disabled={busy||!connected} onClick={()=>configure(f,assignmentDraft[f.field_key]??f.assigned_user_id??'')}>Save assignment</button>{removeKey===f.field_key?<div role="group" aria-label={`Remove ${f.field_name}`} className="space-y-2 rounded-xl border border-red-300 p-3"><p>Remove {f.field_name} from the queue? Recent activity will be kept.</p><div className="flex flex-wrap gap-2"><button type="button" className={`${button} bg-red-700 text-white`} disabled={busy||!connected} onClick={()=>act(f,'remove')}>Confirm removal</button><button type="button" className={button} disabled={busy} onClick={()=>setRemoveKey('')}>Cancel</button></div></div>:<button type="button" className={`${button} text-red-700 dark:text-red-300`} disabled={busy||!connected} onClick={()=>setRemoveKey(f.field_key)}>Remove field</button>}</div>}</article>;})}
  </div>{!loading&&!board.fields.length&&<p>No fields yet. Ask an Admin to add the skills fields.</p>}</div>}
  </div>
  <details className="rounded-2xl border p-4"><summary className="min-h-11 cursor-pointer font-bold">Recent queue activity</summary><ul className="divide-y">{board.activity.map(a=><li key={a.id} className="py-3 text-sm">{a.field_name} · {actions[a.action]||a.action}{a.team&&` · ${a.team}`} · {a.submitted_by} · {new Date(a.created_at).toLocaleTimeString()}</li>)}</ul></details>
 </section>;
}
