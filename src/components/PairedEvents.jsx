import React,{useEffect,useState} from 'react';
import {listPairedEvents,setPairedEvent} from '../pairedEvents.js';
import {listSelectableEvents} from '../api.js';

export function PairedEventSettings({eventId}){
 const [events,setEvents]=useState([]),[pair,setPair]=useState([]),[partner,setPartner]=useState(''),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true),[error,setError]=useState(''),[notice,setNotice]=useState('');
 useEffect(()=>{let live=true;Promise.all([listSelectableEvents(),listPairedEvents(eventId)]).then(([choices,linked])=>{if(live){setEvents(choices.filter(e=>e.id!==eventId&&!e.archivedAt));setPair(linked);}}).catch(e=>{if(live)setError(e.message||'Could not load event pairing.');}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[eventId]);
 const save=async remove=>{setBusy(true);setError('');setNotice('');try{await setPairedEvent(eventId,remove?null:partner,code);setPair(await listPairedEvents(eventId));setCode('');setNotice(remove?'Event pairing removed.':'Events paired. Referees and inspectors can switch events after one sign-in.');}catch(e){setError(e.message||'Could not save event pairing.');}finally{setBusy(false);}};
 const other=pair.find(e=>e.id!==eventId);
 return <section className="space-y-3 rounded-xl border p-4" aria-label="Paired events"><h3 className="font-bold">Paired events</h3><p className="text-sm">Pair two events so referees and inspectors can sign in to either event and switch between them. Records stay in the selected event.</p>
 {loading?<p role="status">Loading paired events...</p>:other?<><p>Paired with <strong>{other.name}</strong></p><button type="button" disabled={busy} onClick={()=>save(true)} className="min-h-[44px] rounded-lg border px-4">Remove pairing</button></>:<>
 <label className="block text-sm font-semibold">Pair with event<select value={partner} onChange={e=>setPartner(e.target.value)} disabled={busy} className="mt-1 min-h-[44px] w-full rounded-lg border bg-white p-2 dark:bg-slate-900"><option value="">Choose event</option>{events.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></label>
 <label className="block text-sm font-semibold">Other event admin code<input type="password" autoComplete="off" value={code} onChange={e=>setCode(e.target.value)} disabled={busy} className="mt-1 min-h-[44px] w-full rounded-lg border bg-white p-2 dark:bg-slate-900"/></label><p className="text-xs">Required unless you already have admin access to both events or developer access.</p>
 <button type="button" disabled={busy||!partner} onClick={()=>save(false)} className="min-h-[44px] rounded-lg bg-indigo-700 px-4 font-semibold text-white disabled:opacity-50">{busy?'Pairing...':'Pair events'}</button></>}
 {error&&<p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}{notice&&<p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">{notice}</p>}</section>;
}

export function PairedEventSwitcher({eventId,onSwitch}){
 const [pair,setPair]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{let live=true;const load=async()=>{try{const rows=await listPairedEvents(eventId);if(live)setPair(rows);}catch{}};void load();const timer=setInterval(()=>{if(!document.hidden)void load();},15000);window.addEventListener('refos-event-pairing-changed',load);return()=>{live=false;clearInterval(timer);window.removeEventListener('refos-event-pairing-changed',load);};},[eventId]);
 if(pair.length!==2)return null;
 const choose=async id=>{if(id===eventId||busy)return;setBusy(true);setError('');try{await onSwitch(id);}catch(e){setError(e.message||'Could not switch events.');}finally{setBusy(false);}};
 return <div className="border-b bg-white px-4 py-3 dark:bg-slate-800"><div className="flex flex-wrap items-center gap-2" role="group" aria-label="Paired event switcher"><span className="font-semibold">Event</span>{pair.map(e=><button key={e.id} type="button" disabled={busy} aria-pressed={e.id===eventId} onClick={()=>choose(e.id)} className={`min-h-[44px] min-w-0 flex-1 break-words rounded-lg border px-3 py-2 text-sm font-semibold ${e.id===eventId?'bg-indigo-700 text-white':'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100'} disabled:opacity-60`}>{e.name}</button>)}</div>{error&&<p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{error}</p>}</div>;
}
