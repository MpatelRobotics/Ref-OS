import React,{useState} from 'react';
import {BookOpen,Home,CalendarDays,Play,Archive,Plus,Sun,Moon,Code2,Server,UserRound,BarChart3} from 'lucide-react';
export default function EventSelectorSidebar({active,theme,onToggleTheme,onSelect,developerPage=false,canArchive=false,canKalshi=false}){
 const [dismissed,setDismissed]=useState(false);
 const choose=(key,event)=>{onSelect(key);setDismissed(true);if(event.detail>0)event.currentTarget.blur();};
 return <nav aria-label="Event selection navigation" onMouseEnter={()=>setDismissed(false)} onFocusCapture={()=>setDismissed(false)} className={`refos-selector-sidebar ${dismissed?'is-dismissed':''}`}>
 <a href="/" className="refos-selector-brand" aria-label="Ref-OS home"><img src="/refos-logo.svg" alt=""/><span>REF-OS</span></a>
 {developerPage ? <><a href="/" title="Events"><CalendarDays size={18} aria-hidden="true"/><span>Events</span></a>{canKalshi&&<button type="button" title="Kalshi" aria-current={active==="kalshi"?"page":undefined} onClick={event=>choose("kalshi",event)}><BarChart3 size={18} aria-hidden="true"/><span>Kalshi</span></button>}{canArchive&&<button type="button" title="Archived events" aria-current={active==="archived"?"page":undefined} onClick={event=>choose("archived",event)}><Archive size={18} aria-hidden="true"/><span>Archived events</span></button>}</> : [["about","About Ref-OS",Home],["active","Events",CalendarDays],["demo","Try the demo",Play],["create","Create event",Plus],["venue","Venue Server",Server],["guide","User Guide",BookOpen],["creator","About & Contact",UserRound]].map(([key,label,Icon])=><button key={key} type="button" aria-label={label} title={label} aria-current={active===key?'page':undefined} onClick={event=>choose(key,event)}><Icon size={18} aria-hidden="true"/><span>{label}</span></button>)}
 <div className="refos-selector-nav-bottom"><button type="button" title={theme==='dark'?'Light mode':'Dark mode'} onClick={onToggleTheme}>{theme==='dark'?<Sun size={18} aria-hidden="true"/>:<Moon size={18} aria-hidden="true"/>}<span>{theme==='dark'?'Light mode':'Dark mode'}</span></button>
 <a href={developerPage?'/':'/?page=developer'} title={developerPage?'Back to events':'Developer login'}><Code2 size={18} aria-hidden="true"/><span>{developerPage?'Back to events':'Developer login'}</span></a></div>
 </nav>;
}
