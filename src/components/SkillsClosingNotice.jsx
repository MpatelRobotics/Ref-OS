import React,{useEffect,useRef,useState} from 'react';
import {skillsClosingNotice,formatSkillsClosingCountdown} from '../skillsQueueClosing.js';
export default function SkillsClosingNotice({value,clock,dark=false,large=false,takeover=false}) {
 const [now,setNow]=useState(clock??Date.now()),anchor=useRef({server:clock??Date.now(),local:Date.now()});
 useEffect(()=>{anchor.current={server:clock??Date.now(),local:Date.now()};setNow(anchor.current.server);},[clock]);
 useEffect(()=>{if(!dark||!value?.closesAt)return;const timer=setInterval(()=>setNow(anchor.current.server+Date.now()-anchor.current.local),1000);return()=>clearInterval(timer);},[dark,value?.closesAt]);
 const notice=skillsClosingNotice(value,dark?now:clock);if(!notice)return null;
 return <aside aria-label="Skills closing notice" className={`${takeover?"min-h-[calc(100dvh-15rem)] flex flex-col items-center justify-center":""} rounded-2xl border ${dark?`${notice.urgent||notice.closed?'border-red-400 bg-red-950 text-red-100':'border-amber-400 bg-amber-950 text-amber-100'} p-6 sm:p-8 text-center`:'border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-600 dark:bg-amber-950 dark:text-amber-100 p-4 sm:p-6'}`}>
  <p className={`${dark?(notice.closed?'text-[clamp(2rem,4.4vw,4rem)]':'text-2xl sm:text-3xl'):'text-lg'} font-bold leading-tight`}>{notice.closed?'Skills line closed to new teams':dark?'Skills line closes in':`Skills line closes ${notice.when}`}</p>
  {dark&&!notice.closed&&<><p role="timer" aria-label="Time left before the skills line closes" aria-live="off" className={`my-4 font-mono ${takeover?"text-[clamp(3.5rem,15vw,18rem)]":large?"text-[clamp(3.5rem,13vw,12rem)]":"text-[clamp(3.5rem,7.5vw,9rem)]"} ${notice.urgent?"text-red-300":""} font-black tabular-nums leading-none tracking-tight`}>{formatSkillsClosingCountdown(notice.remainingSeconds)}</p><p className="text-base sm:text-xl">Line closes {notice.when}</p></>}
  <p className={`mt-3 ${dark?'text-base sm:text-xl':''}`}>{notice.closed?`Entry to the skills line closed ${notice.when}. Teams already in line can continue to be called.`:'Please join the line before the closing time. Teams already in line can continue to be called afterward.'}</p>
 </aside>;
}
