import React, {useState} from 'react';
import {expandDivisions} from '../divisionConfiguration.js';

const input = 'mt-1 w-full min-h-[44px] rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2';
export default function DivisionSetup({rows, onChange, activeId, disabled}) {
  const [selected,setSelected] = useState(rows.some(row=>row.id===activeId)?activeId:rows[0].id);
  const current = rows.find(row=>row.id===selected) || rows[0];
  const [total,setTotal] = useState(String(Math.max(12,rows.length)));
  const [error,setError] = useState('');
  const update = changes => onChange(rows.map(row=>row.id===current.id?{...row,...changes}:row));
  const add = () => {
    const next = expandDivisions(rows,rows.length+1);
    onChange(next); setSelected(next[next.length-1].id); setError('');
  };
  return <fieldset disabled={disabled} className="space-y-4">
    <legend className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">Divisions &amp; fields</legend>
    <p className="text-sm text-slate-600 dark:text-slate-300">Select a division to edit its name and field names. Changes are saved with Save Settings.</p>
    <label className="block text-sm font-semibold">Division to configure<select className={input} value={current.id} onChange={e=>setSelected(Number(e.target.value))}>{rows.map(row=><option key={row.id} value={row.id}>{row.name || 'Unnamed division'}</option>)}</select></label>
    <button type="button" onClick={add} className="min-h-[44px] rounded-lg border px-4 py-2 font-semibold">Add division</button>
    <details className="rounded-xl border p-3">
      <summary className="min-h-11 cursor-pointer font-semibold">Add multiple divisions · {rows.length} configured</summary>
      <p className="text-sm text-slate-500 mt-2">Choose the total needed for this event, including 12 or more. Existing divisions and field names are kept. Save Settings to apply.</p>
      <label className="block text-sm font-semibold mt-3">Total divisions<input type="number" inputMode="numeric" min={rows.length} max={1000} step={1} className={input} value={total} onChange={e=>setTotal(e.target.value)}/></label>
      <button type="button" className="mt-3 min-h-11 rounded-lg border px-4 font-semibold" onClick={()=>{try{onChange(expandDivisions(rows,total));setError('');}catch(e){setError(e.message);}}}>Add missing divisions</button>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </details>
    <label className="block text-sm font-semibold">Division name<input className={input} maxLength={500} value={current.name} onChange={e=>update({name:e.target.value,customName:true})}/></label>
    <label className="block text-sm font-semibold">Number of competition fields<select className={input} value={current.fieldCount} onChange={e=>update({fieldCount:Number(e.target.value)})}>{[1,2,3].map(n=><option key={n} value={n}>{n} {n===1?'field':'fields'}</option>)}</select></label>
    {Array.from({length:current.fieldCount},(_,i)=>`Field ${i+1}`).map(key=><label key={key} className="block text-sm font-semibold">{key} name<input className={input} maxLength={80} value={current.fieldNames[key] || ''} onChange={e=>update({fieldNames:{...current.fieldNames,[key]:e.target.value}})}/></label>)}
    <p className="text-xs text-slate-500 dark:text-slate-400">Division IDs and saved match assignments stay the same. Custom division and field names stay saved across app updates and VEX or TM sync. Synced schedules still determine available match fields and counts.</p>
  </fieldset>;
}
