import React, { useEffect, useRef, useState } from "react";
import { Flag, X } from "lucide-react";

export default function AnnouncementModal({ onClose, onSend, devices = [] }) {
  const [message, setMessage] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [specific, setSpecific] = useState(false);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const panel = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    panel.current?.focus();
    const keydown = e => {
      if (e.key === 'Escape' && !busy) onClose();
      if (e.key !== 'Tab') return;
      const nodes = [...panel.current.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled)')];
      const first = nodes[0], last = nodes[nodes.length-1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last?.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || document.activeElement === panel.current)) { e.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', keydown);
    return () => { document.removeEventListener('keydown', keydown); previous?.focus?.(); };
  }, [onClose, busy]);
  const recipients = devices.filter(d => selected.includes(d.id));
  const send = async () => {
    if (!message.trim() || busy || (specific && !recipients.length)) return;
    setBusy(true); setError('');
    try { await onSend({message: message.trim(), urgent, recipients: specific ? recipients : []}); onClose(); } catch (e) { setError(e.message || 'Could not send. Please try again.'); } finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-[70] bg-black/45 flex items-end sm:items-center justify-center">
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="New announcement" className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto bg-white dark:bg-slate-800 rounded-t-2xl sm:rounded-2xl shadow-xl">
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
          <Flag size={18} className="text-[#D7212B]" /><h2 className="font-bold">New announcement</h2>
          <button aria-label="Close announcement composer" onClick={onClose} className="ml-auto min-h-11 min-w-11 flex items-center justify-center text-slate-400"><X size={20}/></button>
        </div>
        <div className="p-4">
          <fieldset disabled={busy} className="mb-3"><legend className="font-semibold mb-2">Recipients</legend><div className="flex gap-3">{[false,true].map(value => <label key={String(value)} className="p-3 border rounded-xl flex-1"><input type="radio" name="announcementAudience" checked={specific===value} onChange={()=>setSpecific(value)}/> {value ? 'Specific devices' : 'Everyone'}</label>)}</div></fieldset>
          {specific && <div className="mb-3 space-y-2"><p className="text-xs text-slate-500">Select connected devices. Targeting controls delivery, not confidentiality.</p>{!devices.length && <p>No connected devices.</p>}{devices.map(d => <label key={d.id} className="block border rounded-lg p-3"><input type="checkbox" disabled={busy} checked={selected.includes(d.id)} onChange={e=>setSelected(current=>e.target.checked ? [...current,d.id] : current.filter(id=>id!==d.id))}/> {d.name} <span className="text-xs text-slate-500">Device {d.id.slice(-6)}</span></label>)}</div>}
          <label htmlFor="announcement-message" className="block font-semibold mb-2">Announcement</label>
          <textarea id="announcement-message" maxLength={500} disabled={busy} value={message} onChange={(e)=>setMessage(e.target.value)} rows={5} placeholder="Type announcement…"
            className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-base resize-none"/>
          <div className="flex justify-between items-center mt-3"><button className={`min-h-11 border rounded-lg px-3 ${urgent ? 'bg-red-700 text-white' : ''}`} disabled={busy} aria-pressed={urgent} onClick={()=>setUrgent(v=>!v)}>{urgent ? 'Urgent' : 'Mark urgent'}</button><span>{message.length}/500</span></div>
          {error && <p role="alert" className="text-red-600 mt-2">{error}</p>}
        </div>
        <div className="p-4 pt-0 flex gap-2">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg border">Cancel</button>
          <button onClick={send} disabled={!message.trim() || busy || (specific && !recipients.length)} className="flex-1 px-4 py-2.5 rounded-lg bg-[#0D0F32] text-white font-semibold disabled:bg-slate-300">{busy ? "Sending…" : (specific ? `Send to ${recipients.length} devices` : "Send to everyone")}</button>
        </div>
      </div>
    </div>
  );
}
