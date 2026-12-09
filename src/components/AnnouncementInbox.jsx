import React, { useEffect, useRef, useState } from 'react';
import { Megaphone } from 'lucide-react';

export default function AnnouncementInbox({ entries, eventName, isRead, onDismiss }) {
  const [open, setOpen] = useState(false);
  const panel = useRef(null);
  const trigger = useRef(null);
  useEffect(() => {
    if (!open) return;
    panel.current?.focus();
    const keydown = event => {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
      if (event.key !== 'Tab') return;
      const items = [...panel.current.querySelectorAll('button')];
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && (document.activeElement === last || document.activeElement === panel.current)) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener('keydown', keydown);
    return () => document.removeEventListener('keydown', keydown);
  }, [open]);
  const unread = entries.filter(entry => !isRead(entry.id));
  const urgent = unread.some(entry => entry.urgent);
  return <div className="refos-desktop-strip max-w-2xl mx-auto px-4 pt-3 flex justify-end">
    <button ref={trigger} onClick={() => setOpen(true)} aria-label={`${urgent ? 'Urgent announcement' : 'Announcements'}${unread.length ? `, ${unread.length} unread` : ''}`} title="Announcements" className={`relative h-12 w-12 shrink-0 inline-flex items-center justify-center rounded-xl border ${urgent ? 'border-red-500 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100' : 'border-slate-300 bg-white dark:bg-slate-900'}`}>
      <Megaphone size={23} aria-hidden="true"/>
      {unread.length > 0 && <span aria-hidden="true" className={`absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full text-xs font-bold flex items-center justify-center text-white ${urgent ? 'bg-red-700' : 'bg-indigo-600'}`}>{unread.length > 99 ? '99+' : unread.length}</span>}
    </button>
    {open && <div className="fixed inset-0 z-[70] bg-black/50 flex items-end sm:items-center justify-center p-3"><section ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Announcements" className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 p-5 shadow-xl">
      <header className="flex items-center justify-between gap-3"><h2 className="font-bold text-xl">Announcements</h2><button className="min-h-11 px-3 border rounded-lg" onClick={() => { setOpen(false); trigger.current?.focus(); }}>Close</button></header><p className="text-sm text-slate-500 my-3">{eventName}</p><div className="space-y-3">{entries.length === 0 && <p>No announcements yet.</p>}{entries.map(entry => <article key={entry.id} className={`border rounded-xl p-4 ${entry.urgent ? 'border-red-400 bg-red-50 dark:bg-red-950/40' : 'border-slate-300 dark:border-slate-700'}`}>
      {entry.urgent && <strong className="text-red-700 dark:text-red-300">URGENT</strong>}
      <p className="whitespace-pre-wrap break-words my-2">{entry.message}</p><p className="text-xs text-slate-500">{entry.by ? `${entry.by} · ` : ''}{new Date(entry.createdAt).toLocaleString()}</p>
      <div className="flex justify-between items-center mt-2"><span className="text-sm">{isRead(entry.id) ? 'Dismissed' : 'New'}</span>{!isRead(entry.id) && <button className="min-h-11 px-3 rounded-lg border" onClick={() => onDismiss(entry.id)}>Dismiss</button>}</div>
    </article>)}</div></section></div>}
  </div>;
}
