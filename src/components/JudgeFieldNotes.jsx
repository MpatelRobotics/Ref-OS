import React,{useEffect,useId,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {MessageSquare,X} from 'lucide-react';
import {uuid} from '../uuid.js';
import {submitJudgeFieldNote,listJudgeFieldNotes,listOwnJudgeFieldNotes,editJudgeFieldNote,listJudgeFieldNoteHistory} from '../judgeFieldNotes.js';
import {judgeNoteDraftKey,readJudgeNoteDraft,saveJudgeNoteDraft,clearJudgeNoteDraft} from '../judgeFieldNoteDrafts.js';
const input='mt-1 block w-full min-h-[44px] rounded-lg border border-slate-300 bg-white p-2.5 text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100';

export function JudgeFieldNoteButton({eventId,sessionId,divisionId,meName,meRole='',userId=null,teams=[],matchTeams=null,matchRef='',defaultContext='match',defaultTeam='',submit=submitJudgeFieldNote}){
 const [open,setOpen]=useState(false),[notice,setNotice]=useState('');const trigger=useRef();
 return <div className="min-w-0">
  <button ref={trigger} type="button" onClick={()=>{setNotice('');setOpen(true);}} className="w-full min-h-[72px] text-left rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5 dark:border-indigo-800 dark:bg-indigo-950/30"><span className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-200"><MessageSquare size={15}/>Field note to judges</span><span className="mt-1 block text-xs text-slate-600 dark:text-slate-300">Send a positive or negative observation</span></button>
  {notice&&<p role="status" className="text-sm text-emerald-700 dark:text-emerald-300">{notice}</p>}
  {open&&createPortal(<JudgeFieldNoteForm {...{eventId,sessionId,divisionId,meName,meRole,userId,teams,matchTeams,matchRef,defaultContext,defaultTeam,submit}} onClose={()=>{setOpen(false);trigger.current?.focus();}} onSaved={()=>{setOpen(false);setNotice('Field note sent to judges.');trigger.current?.focus();}}/>,document.body)}
 </div>;
}
function JudgeFieldNoteForm({eventId,sessionId,divisionId,meName,meRole,userId,teams,matchTeams,matchRef,defaultContext,defaultTeam='',submit,onClose,onSaved,editing=null,edit=editJudgeFieldNote}){
 const draftKey=judgeNoteDraftKey({userId,eventId,sessionId,divisionId,matchRef,contextType:defaultContext,editId:editing?.id})+(defaultTeam?`::team:${defaultTeam}`:'');
 const [initial]=useState(()=>readJudgeNoteDraft(draftKey));
 const [id]=useState(()=>initial?.id||editing?.id||uuid()),[editId]=useState(()=>initial?.editId||uuid()),[expectedRevision]=useState(()=>initial?.expectedRevision??editing?.revision??1);
 const [contextType,setContextType]=useState(initial?.contextType||editing?.context_type||defaultContext),[team,setTeam]=useState(initial?.team||editing?.team||defaultTeam),[submitter,setSubmitter]=useState(initial?.submitter||editing?.submitted_by||meName||''),[match,setMatch]=useState(initial?.match??editing?.match_ref??matchRef),[sentiment,setSentiment]=useState(initial?.sentiment||editing?.sentiment||''),[note,setNote]=useState(initial?.note??editing?.note??''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [draftStatus,setDraftStatus]=useState(initial?'Saved draft restored.':''),completed=useRef(false);
 const [details,setDetails]=useState(()=>({...{teamName:teams.find(t=>t.number===defaultTeam)?.name||'',organizationName:teams.find(t=>t.number===defaultTeam)?.organization||'',volunteerPosition:meRole||'',signerName:'',signerRole:'',signedDate:'',signedTime:''},...(editing?.form_details||{}),...(initial?.details||{})}));
 const draft=()=>({id,editId,expectedRevision,contextType,team,submitter,match,sentiment,note,details});
 const storeDraft=()=>{try{saveJudgeNoteDraft(draftKey,draft());setDraftStatus('Draft saved on this device.');return true;}catch{setDraftStatus('Draft could not be saved on this device. Keep the form open.');return false;}};
 useEffect(()=>{if(!completed.current&&(team||note||sentiment))storeDraft();},[id,editId,contextType,team,submitter,match,sentiment,note,details,draftKey]);
 const restricted=contextType==='match'&&Array.isArray(matchTeams);
 const eligibleTeams=restricted?teams.filter(row=>matchTeams.includes(row.number)):teams;
 const selectTeam=number=>{number=number.trim().toUpperCase();const found=teams.find(row=>row.number===number);setTeam(number);setDetails(current=>({...current,teamName:found?.name||'',organizationName:found?.organization||''}));};
 const detail=(key,value)=>setDetails(current=>({...current,[key]:value}));
 const listId=useId(),form=useRef();
 useEffect(()=>{const listener=event=>{
  if(event.key==='Escape'&&!busy)onClose();
  if(event.key==='Tab'){const nodes=[...form.current.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled)')];if(!nodes.length){event.preventDefault();return;}const first=nodes[0],last=nodes.at(-1);if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}
 };document.addEventListener('keydown',listener);return()=>document.removeEventListener('keydown',listener);},[busy,onClose]);
 const save=async event=>{event.preventDefault();if(busy)return;setBusy(true);setError('');try{await (editing?edit:submit)({id,editId,expectedRevision,eventId,sessionId,divisionId,team:team.trim().toUpperCase(),submitter:submitter.trim(),matchRef:contextType==='non_match'?'':match.trim(),contextType,sentiment,note:note.trim(),formDetails:Object.fromEntries(Object.entries(details).map(([key,value])=>[key,value.trim()]))});completed.current=true;try{clearJudgeNoteDraft(draftKey);}catch{}onSaved();}catch(err){setError(err?.message||'Could not send. Your note is still in this form; reconnect and try again.');}finally{setBusy(false);}};
 return <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-3"><form ref={form} role="dialog" aria-modal="true" aria-labelledby="judge-field-note-title" onSubmit={save} className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 text-slate-900 shadow-xl dark:bg-slate-800 dark:text-slate-100 space-y-4">
  <div className="flex items-center gap-3"><img src="/refos-logo.svg" alt="REF-OS" className="h-14 w-14 object-contain"/><h2 id="judge-field-note-title" className="flex-1 text-lg font-bold">Volunteer Field Note to Judge Advisor</h2><button type="button" aria-label="Close field note" disabled={busy} onClick={onClose} className="min-h-[44px] min-w-[44px] grid place-items-center"><X/></button></div>
  <p className="text-sm text-slate-600 dark:text-slate-300">You can view and edit your own notes. Admins, developers and judge advisors can read all submitted notes. Drafts stay on this device; internet is required to submit or save edits.</p>
  {draftStatus&&<p role="status" className="text-xs text-slate-600 dark:text-slate-300">{draftStatus}</p>}
  <fieldset disabled={busy} className="space-y-4">
  <label className="block text-sm font-semibold">Choose team<select aria-label="Choose team" className={input} value={eligibleTeams.some(row=>row.number===team)?team:''} onChange={e=>selectTeam(e.target.value)}><option value="">Select a team</option>{eligibleTeams.map(row=><option key={row.number} value={row.number}>{row.number} - {row.name||'Team'}</option>)}</select></label>
  <label className="block text-sm font-semibold">Team number<input aria-label="Team number" readOnly={restricted} autoFocus required maxLength={20} list={listId} className={input} value={team} onChange={event=>selectTeam(event.target.value)}/><datalist id={listId}>{eligibleTeams.map(row=><option key={row.number} value={row.number}>{row.name}</option>)}</datalist></label>
  <label className="block text-sm font-semibold">Team name<input maxLength={180} className={input} value={details.teamName} onChange={e=>detail('teamName',e.target.value)}/></label>
  <label className="block text-sm font-semibold">Organization name<input maxLength={180} className={input} value={details.organizationName} onChange={e=>detail('organizationName',e.target.value)}/></label>
  <h3 className="border-t pt-3 font-bold">This note is from</h3>
  <label className="block text-sm font-semibold">Submitted by<input required maxLength={120} className={input} value={submitter} onChange={event=>setSubmitter(event.target.value)}/></label>
  <label className="block text-sm font-semibold">Volunteer position<input required maxLength={120} className={input} value={details.volunteerPosition} onChange={e=>detail('volunteerPosition',e.target.value)}/></label>
  <label className="block text-sm font-semibold">Activity<select className={input} value={contextType} onChange={event=>{setContextType(event.target.value);if(event.target.value==='match'&&Array.isArray(matchTeams)&&!matchTeams.includes(team))selectTeam('');setMatch(event.target.value==='match'?matchRef:'');}}><option value="match">Match</option><option value="non_match">Non-match</option><option value="skills">Skills</option></select></label>
  {contextType!=='non_match'&&<label className="block text-sm font-semibold">{contextType==='skills'?'Skills run (optional)':'Match number (optional)'}<input maxLength={80} placeholder={contextType==='skills'?'e.g. Driver Skills run 2':'e.g. Q12 or R16-1'} className={input} value={match} onChange={event=>setMatch(event.target.value)}/></label>}
  <label className="block text-sm font-semibold">Note type<select required className={input} value={sentiment} onChange={event=>setSentiment(event.target.value)}><option value="">Select positive or negative</option><option value="positive">Positive</option><option value="negative">Negative</option></select></label>
  <p className="text-sm">Please provide positive or negative feedback about a specific team for the judges to consider in their deliberations for awards. Include specific details.</p>
  <div><label htmlFor={`${listId}-note`} className="block text-sm font-semibold">Notes</label><textarea id={`${listId}-note`} required maxLength={8000} rows={5} className={input} value={note} onChange={event=>setNote(event.target.value)}/></div>
  <details className="space-y-3 border-t pt-3"><summary className="min-h-11 cursor-pointer font-bold">Leadership sign-off (optional)</summary><p className="text-sm">Volunteers can submit without leadership sign-off. Add it only when available.</p>
  <label className="block text-sm font-semibold">Sign-off position<select aria-label="Sign-off position" className={input} value={details.signerRole} onChange={e=>detail('signerRole',e.target.value)}><option value="">Choose position</option>{['Head Referee','Division Manager','Field Manager','Event Partner'].map(role=><option key={role}>{role}</option>)}</select></label>
  <label className="block text-sm font-semibold">Print and sign full name<input maxLength={120} className={input} value={details.signerName} onChange={e=>detail('signerName',e.target.value)}/></label>
  <div className="grid grid-cols-2 gap-3"><label className="block text-sm font-semibold">Date<input type="date" className={input} value={details.signedDate} onChange={e=>detail('signedDate',e.target.value)}/></label><label className="block text-sm font-semibold">Time<input type="time" className={input} value={details.signedTime} onChange={e=>detail('signedTime',e.target.value)}/></label></div>
  </details>
  </fieldset>
  {error&&<p role="alert" className="text-sm font-semibold text-red-700 dark:text-red-300">{error}</p>}
  <div className="flex flex-wrap gap-3"><button type="button" disabled={busy} onClick={onClose} className="min-h-[44px] rounded-lg border px-4">Close</button><button type="button" disabled={busy||!userId} onClick={()=>{if(storeDraft())onClose();}} className="min-h-[44px] rounded-lg border px-3">Save draft &amp; close</button><button type="button" disabled={busy} onClick={()=>{if(window.confirm("Discard this draft?")){completed.current=true;try{clearJudgeNoteDraft(draftKey);}catch{}onClose();}}} className="min-h-[44px] rounded-lg border px-3">Discard draft</button><button disabled={busy||!team.trim()||!submitter.trim()||!sentiment||!note.trim()||!details.volunteerPosition.trim()||(restricted&&!matchTeams.includes(team))} className="min-h-[44px] flex-1 rounded-lg bg-indigo-700 px-4 font-semibold text-white disabled:opacity-50">{busy?'Saving…':editing?'Save changes':'Send field note'}</button></div>
 </form></div>;
}

export function JudgeFieldNotes({eventId,eventName="Event",sessionId,sessionName="",divisionId,divisions=[],contacts=[],list=listJudgeFieldNotes}){
 const [rows,setRows]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);
 const [exporting,setExporting]=useState(false),[exportError,setExportError]=useState('');
 const exportPdf=async()=>{
  if(exporting)return;setExporting(true);setExportError('');
  try{
   // Re-read through the private API so export honors current server permissions.
   const fresh=await list({eventId,sessionId,divisionId});
   const {downloadJudgeFieldNotesPdf}=await import('../judgeFieldNotesPdf.js');
   await downloadJudgeFieldNotesPdf({eventName,sessionName,divisions,contacts,rows:fresh});
  }catch(err){setExportError(err?.message||'Could not export field notes. Reconnect and try again.');}
  finally{setExporting(false);}
 };

 useEffect(()=>{let active=true,flight=false;const load=async()=>{if(flight)return;flight=true;try{const notes=await list({eventId,sessionId,divisionId});if(active){setRows(notes);setError('');}}catch(err){if(active){setRows([]);setError(err?.message||'Could not load field notes.');}}finally{flight=false;if(active)setLoading(false);}};
 setRows([]);setLoading(true);void load();const timer=setInterval(()=>{if(!document.hidden)void load();},15000);window.addEventListener('focus',load);return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',load);};},[eventId,sessionId,divisionId,list]);
 return <details className="mb-4 rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"><summary className="min-h-[48px] cursor-pointer p-4 font-bold">Field notes to judges{!loading&&!error?` (${rows.length})`:''}</summary><div className="space-y-3 px-4 pb-4">
  <div className="flex flex-wrap items-center gap-3"><button type="button" onClick={exportPdf} disabled={loading||!!error||exporting||!rows.length} className="min-h-[44px] rounded-lg border border-indigo-300 px-4 py-2 font-semibold text-indigo-800 disabled:opacity-50 dark:border-indigo-700 dark:text-indigo-200">{exporting?'Exporting PDF...':'Export PDF'}</button><p className="text-xs text-slate-600 dark:text-slate-300">All field notes for this event and session, across divisions.</p></div>
  {exportError&&<p role="alert" className="text-red-700 dark:text-red-300">{exportError}</p>}
  {loading?<p role="status">Loading field notes…</p>:error?<p role="alert" className="text-red-700 dark:text-red-300">{error}</p>:!rows.length?<p>No field notes submitted.</p>:rows.map(row=><article key={row.id} className="rounded-lg border border-slate-200 p-3 dark:border-slate-700"><div className="flex flex-wrap items-center gap-2"><strong>{row.team}{row.form_details?.teamName?` - ${row.form_details.teamName}`:""}</strong><span className={`rounded-full px-2 py-1 text-xs font-semibold ${row.sentiment==='positive'?'bg-emerald-100 text-emerald-900':'bg-amber-100 text-amber-900'}`}>{row.sentiment==='positive'?'Positive':'Negative'}</span><span className="text-sm">{row.context_type==='non_match'?'Non-match':row.context_type==='skills'?`Skills${row.match_ref?' - '+row.match_ref:''}`:row.match_ref?`Match ${row.match_ref}`:'Match'}</span></div>{row.division_id>0&&<p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{divisions.find(division=>Number(division.id)===row.division_id)?.name||`Division ${row.division_id}`}</p>}<p className="mt-1 text-sm">{row.form_details?.organizationName}</p><p className="mt-2 whitespace-pre-wrap break-words">{row.note}</p>{row.form_details?.signerName&&<p className="mt-2 text-sm">Sign-off: {row.form_details.signerName} ({row.form_details.signerRole}) · {row.form_details.signedDate} {row.form_details.signedTime}</p>}<JudgeFieldNoteHistory row={row}/><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Submitted by {row.submitted_by}{row.form_details?.volunteerPosition && <> | Volunteer position: {row.form_details.volunteerPosition}</>} · {new Date(row.created_at).toLocaleString()}</p></article>)}
 </div></details>;
}

function NoteVersion({value}){
 const form=value.form_details||{};
 return <div className="space-y-1 text-sm"><p><strong>Team:</strong> {value.team} {form.teamName} {form.organizationName}</p><p><strong>Submitted by:</strong> {value.submitted_by} {form.volunteerPosition}</p><p><strong>Activity:</strong> {value.context_type} {value.match_ref}</p><p><strong>Feedback:</strong> {value.sentiment}</p><p className="whitespace-pre-wrap break-words">{value.note}</p>{form.signerName&&<p>Sign-off: {form.signerName}, {form.signerRole}, {form.signedDate} {form.signedTime}</p>}</div>;
}
export function JudgeFieldNoteHistory({row,list=listJudgeFieldNoteHistory}){
 const [rows,setRows]=useState([]),[error,setError]=useState(''),[open,setOpen]=useState(false),[loading,setLoading]=useState(false);
 useEffect(()=>{if(!open)return;let active=true;setLoading(true);list(row.id).then(value=>{if(active){setRows(value);setError('');}}).catch(e=>{if(active)setError(e.message||'Could not load edit history.');}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[row.id,row.revision,open,list]);
 if(!(row.revision>1))return null;
 return <details className="mt-2 rounded-lg border p-2" onToggle={e=>{if(e.target===e.currentTarget)setOpen(e.currentTarget.open);}}><summary className="min-h-11 cursor-pointer text-sm font-semibold">Edit history ({row.revision-1})</summary><p className="text-xs">Last edited {new Date(row.updated_at).toLocaleString()}</p>{loading?<p role="status">Loading edit history…</p>:error?<p role="alert">{error}</p>:rows.map(item=><section key={item.id} className="my-2 space-y-2 border-t pt-2"><h4 className="font-semibold">Revision {item.revision} · {new Date(item.edited_at).toLocaleString()}</h4><h5 className="font-semibold">Before</h5><NoteVersion value={item.before_note}/><h5 className="font-semibold">After</h5><NoteVersion value={item.after_note}/></section>)}</details>;
}
export function MyJudgeFieldNotes({eventId,sessionId,userId,teams=[],meName='',meRole='',list=listOwnJudgeFieldNotes,edit=editJudgeFieldNote}){
 const [open,setOpen]=useState(false),[rows,setRows]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(false),[editing,setEditing]=useState(null),[tick,setTick]=useState(0);
 const trigger=useRef(null);
 useEffect(()=>{if(!open||!userId)return;let active=true;setLoading(true);list({eventId,sessionId,userId}).then(value=>{if(active){setRows(value);setError('');}}).catch(e=>{if(active)setError(e.message||'Could not load your notes.');}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[eventId,sessionId,userId,open,tick,list]);
 if(!userId)return null;
 return <details className="my-3 rounded-xl border p-3" onToggle={e=>{if(e.target!==e.currentTarget)return;setOpen(e.currentTarget.open);if(e.currentTarget.open)setTick(n=>n+1);}}><summary className="min-h-11 cursor-pointer font-semibold">My submitted field notes</summary><p className="mb-2 text-sm">Correct your own notes here. Authorized judging leaders can see the edit history.</p><button type="button" onClick={()=>setTick(n=>n+1)} className="min-h-11 rounded-lg border px-3">Refresh my notes</button>{loading?<p role="status">Loading your notes…</p>:error?<p role="alert">{error}</p>:!rows.length?<p>No notes submitted by you in this event and session.</p>:rows.map(row=><article key={row.id} className="mt-3 rounded-lg border p-3"><strong>{row.team} - {row.sentiment==='positive'?'Positive':'Negative'} - {row.match_ref||row.context_type}</strong><p className="my-2 whitespace-pre-wrap break-words">{row.note}</p><button type="button" className="min-h-11 rounded-lg border px-3" onClick={e=>{trigger.current=e.currentTarget;setEditing(row);}}>Edit my note</button><JudgeFieldNoteHistory row={row}/></article>)}{editing&&createPortal(<JudgeFieldNoteForm key={editing.id} eventId={eventId} sessionId={editing.session_id} divisionId={editing.division_id} userId={userId} meName={meName} meRole={meRole} teams={teams} matchTeams={null} matchRef={editing.match_ref||''} defaultContext={editing.context_type} editing={editing} edit={edit} onClose={()=>{setEditing(null);trigger.current?.focus();}} onSaved={()=>{setEditing(null);setTick(n=>n+1);trigger.current?.focus();}}/>,document.body)}</details>;
}
