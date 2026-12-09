import React,{useState} from 'react';
import {AIR_RULES,AIR_MANUAL,AIR_QA} from '../airRules.js';
export default function AirRules(){
 const [query,setQuery]=useState('');
 const words=query.toLowerCase().replace(/[<>]/g,'').trim().split(/\s+/).filter(Boolean);
 const rows=AIR_RULES.filter(rule=>words.every(word=>`${rule.code} ${rule.desc} ${rule.category}`.toLowerCase().includes(word)));
 return <section aria-label="VEX AIR rules" className="space-y-4">
  <h2 className="text-xl font-bold">VEX AIR · Pick &amp; Drop</h2>
  <p className="text-sm">2026–2027 · Manual v1.2 quick reference. Summaries identify rules; use the full manual for requirements, exceptions and penalties.</p>
  <div className="flex flex-wrap gap-3"><a className="min-h-11 border rounded-lg px-3 py-2 underline" href={`${AIR_MANUAL}introduction/`} target="_blank" rel="noopener noreferrer">Official AIR manual</a><a className="min-h-11 border rounded-lg px-3 py-2 underline" href={AIR_QA} target="_blank" rel="noopener noreferrer">Official AIR Q&amp;A</a></div>
  <label className="block font-semibold">Search AIR rules<input className="block w-full min-h-11 rounded-lg border bg-white dark:bg-slate-900 p-3 mt-2" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rule code or keywords"/></label>
  <p className="text-sm text-slate-500">{rows.length} of {AIR_RULES.length} rules</p>
  {[...new Set(rows.map(row=>row.category))].map(category=><section key={category}><h3 className="font-semibold my-2">{category}</h3><ul className="rounded-xl border divide-y dark:divide-slate-700">{rows.filter(row=>row.category===category).map(row=><li key={row.code} className="p-3 flex gap-3"><strong className="font-mono w-16 shrink-0">&lt;{row.code}&gt;</strong><span className="flex-1">{row.desc}</span><a href={row.source} target="_blank" rel="noopener noreferrer" aria-label={`Read official ${row.code} section`} className="underline min-h-11">Manual</a></li>)}</ul></section>)}
  {!rows.length&&<p role="status">No AIR rules match this search.</p>}
 </section>;
}
