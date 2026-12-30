import {skillsClosingNotice} from '../skillsQueueClosing.js';
import SkillsClosingNotice from './SkillsClosingNotice.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {activeSkillsCall,skillsCallLabel,skillsCallCountdown,formatSkillsCallCountdown} from '../skillsQueueCalls.js';

// Monitor view deliberately shows only field calls, never staff names or controls.
export default function SkillsQueueDisplay({eventName,connected,loading,call,automaticCalling=false,nextCallAt=null,closingNotice,clock,onClose,onOpenDisplay,exitLabel="Exit display"}) {
 const screen=useRef(null),[fullscreenError,setFullscreenError]=useState('');
 const [displayClock,setDisplayClock]=useState(clock??Date.now()),clockAnchor=useRef({server:clock??Date.now(),local:Date.now()});
 useEffect(()=>{clockAnchor.current={server:clock??Date.now(),local:Date.now()};setDisplayClock(clockAnchor.current.server);},[clock]);
 useEffect(()=>{const timer=setInterval(()=>setDisplayClock(clockAnchor.current.server+Date.now()-clockAnchor.current.local),1000);return()=>clearInterval(timer);},[]);
 const active=connected&&activeSkillsCall(call,displayClock);
 const nextCallSeconds=skillsCallCountdown(nextCallAt,displayClock);
 const closing=skillsClosingNotice(closingNotice,displayClock);
 const countdownOnly=connected&&!active&&!!closing?.finalMinute;
 const [soundOn,setSoundOn]=useState(false),[soundError,setSoundError]=useState('');
 const audio=useRef(null),lastCall=useRef(call?.id?String(call.id):null);
 const chime=async()=>{
  const context=audio.current;if(!context)return;
  if(context.state!=='running')await context.resume();
  if(context.state!=='running')throw Error('Sound is paused by this browser. Tap Enable sound again.');
  [660,880].forEach((frequency,index)=>{const tone=context.createOscillator(),gain=context.createGain(),start=context.currentTime+index*0.15;tone.frequency.value=frequency;gain.gain.setValueAtTime(0,start);gain.gain.linearRampToValueAtTime(0.16,start+0.015);gain.gain.exponentialRampToValueAtTime(0.001,start+0.3);tone.connect(gain);gain.connect(context.destination);tone.start(start);tone.stop(start+0.31);tone.onended=()=>{tone.disconnect();gain.disconnect();};});
 };
 const toggleSound=async()=>{
  if(soundOn){setSoundOn(false);return;}
  try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw Error('Sound is unavailable in this browser.');if(!audio.current)audio.current=new Context();await audio.current.resume();await chime();setSoundError('');setSoundOn(true);}
  catch(e){setSoundOn(false);setSoundError(e.message);}
 };
 useEffect(()=>{const id=call?.id?String(call.id):null;if(!id)return;const previous=lastCall.current;lastCall.current=id;if(connected&&active&&soundOn&&id!==previous)void chime().catch(e=>{setSoundOn(false);setSoundError(e.message);});},[call?.id,connected,active,soundOn]);
 useEffect(()=>()=>{audio.current?.close().catch(()=>{});},[]);

 const fullscreen=async()=>{try{if(!screen.current?.requestFullscreen)throw Error('Use your browser’s full-screen option for this display.');await screen.current.requestFullscreen();}catch(e){setFullscreenError(e.message);}};
 return <section ref={screen} aria-label="Skills queue display" className="fixed inset-0 z-[95] overflow-y-auto bg-slate-950 text-white p-5 sm:p-10">
  <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-700 pb-5"><div><p className="text-sm font-bold uppercase tracking-widest text-indigo-300">REF-OS · Skills Queue</p><h1 className="mt-1 text-xl sm:text-3xl font-bold">{eventName}</h1></div><div className="flex flex-wrap gap-2"><button onClick={toggleSound} aria-pressed={soundOn} className="min-h-11 rounded-lg border border-slate-600 px-4">{soundOn?"Sound on · Mute":"Enable sound"}</button><button onClick={onOpenDisplay} className="min-h-11 rounded-lg border border-slate-600 px-4">Open display in new tab</button><button onClick={fullscreen} className="min-h-11 rounded-lg border border-slate-600 px-4">Full screen</button><button onClick={onClose} className="min-h-11 rounded-lg border border-slate-600 px-4">{exitLabel}</button></div></header>
  {soundError&&<p role="alert" className="mt-3 text-amber-200">{soundError}</p>}
  {!soundOn&&!soundError&&<p className="mt-3 text-sm text-slate-400">Enable sound on this display for a chime with each new field call. Enabling plays a test chime.</p>}
  {fullscreenError&&<p role="status" className="mt-3 text-amber-200">{fullscreenError}</p>}
  <div className={connected&&closingNotice?"mt-6 space-y-6":""}>
  {connected&&closingNotice&&<SkillsClosingNotice value={closingNotice} clock={displayClock} dark large={!!closing?.critical} takeover={countdownOnly}/>}
  {!countdownOnly&&<div role="status" aria-live="polite" className={`${connected&&closingNotice?"rounded-3xl border p-6 text-center sm:p-8 flex flex-col justify-center":"my-8 rounded-3xl border p-8 text-center sm:p-14"} ${active?'border-emerald-500 bg-emerald-950':'border-slate-700 bg-slate-900'}`}>
   {!connected?<><p className="text-2xl font-bold text-amber-300">{loading?'Connecting…':'Display connection lost'}</p><p className="mt-4 text-xl">Please wait for instructions from the skills line manager.</p></>:active?<><p className="text-2xl sm:text-4xl font-semibold text-emerald-200">Next team, please go to</p><p key={call.id} className="my-6 break-words text-5xl sm:text-8xl font-black leading-tight">{skillsCallLabel(call.field_name)}</p><p className="text-xl text-emerald-100">The next team in line may proceed.</p></>:<><p className="text-3xl sm:text-6xl font-black">Please wait here</p><p className="mt-6 text-xl sm:text-3xl text-slate-300">We’ll show your skills field when it’s your turn.</p></>}
  </div>}
  {!countdownOnly&&connected&&automaticCalling&&nextCallSeconds!==null&&<div className="mx-auto my-6 max-w-3xl rounded-2xl border border-indigo-500 bg-indigo-950 p-5 text-center sm:p-8"><p className="text-xl font-semibold text-indigo-200 sm:text-3xl">Next field call</p><p role="timer" aria-label="Time until next field call" aria-live="off" className="mt-3 font-mono text-5xl font-black tabular-nums text-white sm:text-7xl">{nextCallSeconds>0?formatSkillsCallCountdown(nextCallSeconds):'Calling...'}</p></div>}
  </div>
 </section>;
}
