import React, {useState} from "react";

export default function VolunteerProfileForm({me={},refereeRequired=false,onSave,submitLabel="Save",nameOnly=false,phoneHelp="Visible in the Event Contact Directory."}) {
  const parts=String(me.fullName||"").trim().split(/\s+/).filter(Boolean);
  const [firstName,setFirst]=useState(parts[0]||""),[lastName,setLast]=useState(parts.slice(1).join(" ")||"");
  const [nickname,setNickname]=useState(me.nickname||""),[phone,setPhone]=useState(me.phone||"");
  const [useNickname,setUseNickname]=useState(!!me.nickname&&me.nickname!==me.fullName),[usePhone,setUsePhone]=useState(!!me.phone);
  const [assignment,setAssignment]=useState(me.refereeAssignment||""),[saving,setSaving]=useState(false),[error,setError]=useState("");
  const valid=!!firstName.trim()&&!!lastName.trim()&&(nameOnly||!useNickname||!!nickname.trim())&&(!refereeRequired||["skills","match","both"].includes(assignment));
  const inputClass="mt-1 w-full rounded-lg border border-slate-300 bg-transparent px-3 py-2.5 dark:border-slate-600";
  const submit=async event=>{event.preventDefault();if(!valid||saving)return;setSaving(true);setError("");try{const fullName=`${firstName.trim()} ${lastName.trim()}`;await onSave({fullName,nickname:!nameOnly&&useNickname?nickname.trim():fullName,phone:!nameOnly&&usePhone?phone.trim():"",refereeAssignment:refereeRequired?assignment:me.refereeAssignment||""});}catch(e){setError(e.message||"Could not save your profile. Try again.");}finally{setSaving(false);}};
  return <form onSubmit={submit} className="space-y-3">
    <div className="grid grid-cols-2 gap-3"><label className="text-sm font-semibold">First name<input required autoComplete="given-name" value={firstName} onChange={e=>setFirst(e.target.value)} className={inputClass}/></label><label className="text-sm font-semibold">Last name<input required autoComplete="family-name" value={lastName} onChange={e=>setLast(e.target.value)} className={inputClass}/></label></div>
    {!nameOnly&&<><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={useNickname} onChange={e=>setUseNickname(e.target.checked)}/>Include a nickname</label>
    {useNickname&&<label className="block text-sm font-semibold">Nickname<input required value={nickname} onChange={e=>setNickname(e.target.value)} className={inputClass}/></label>}
    <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={usePhone} onChange={e=>setUsePhone(e.target.checked)}/>Add a phone number</label>
    {usePhone&&<div><label className="block text-sm font-semibold">Phone number<input type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={e=>setPhone(e.target.value)} className={inputClass}/></label><p className="mt-1 text-xs text-slate-500">{phoneHelp}</p></div>}
    </>}
    {refereeRequired&&<fieldset><legend className="mb-1 text-sm font-semibold">Referee assignment (required)</legend>{[["skills","Skills Referee"],["match","Match Referee"],["both","Both"]].map(([value,label])=><label key={value} className="flex min-h-11 items-center gap-2 text-sm"><input type="radio" name="referee-assignment" required value={value} checked={assignment===value} onChange={()=>setAssignment(value)}/>{label}</label>)}</fieldset>}
    {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
    <button disabled={!valid||saving} className="w-full rounded-lg bg-slate-900 py-2.5 font-semibold text-white disabled:bg-slate-300">{saving?"Saving…":submitLabel}</button>
  </form>;
}
