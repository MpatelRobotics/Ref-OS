import React,{useEffect,useState} from 'react';
import {eventOnboardingUrl,buildEventOnboardingPdf} from '../eventOnboardingQr.js';

export default function EventOnboardingQr({eventId,eventName,onClose}) {
  const [qr,setQr]=useState(''),[preview,setPreview]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  let url='';try{url=eventOnboardingUrl(eventId);}catch{}
  useEffect(()=>{let active=true;setQr('');setError('');import('qrcode').then(({default:QRCode})=>QRCode.toDataURL(eventOnboardingUrl(eventId),{width:600,margin:4})).then(value=>{if(active)setQr(value);}).catch(e=>{if(active)setError(e.message);});return()=>{active=false;};},[eventId]);
  useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
  const pdf=async download=>{setBusy(true);setError('');try{const bytes=await buildEventOnboardingPdf({eventId,eventName});const href=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));if(download){const a=document.createElement('a');a.href=href;a.download='REF-OS-Event-Sign-In-QR.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);}else setPreview(href);}catch(e){setError(e.message);}finally{setBusy(false);}};
  return <div className="fixed inset-0 z-[80] overflow-y-auto bg-slate-100 p-4 text-slate-900 dark:bg-slate-900 dark:text-white"><section className="mx-auto max-w-xl space-y-4 rounded-2xl bg-white p-5 dark:bg-slate-800">
    <button className="min-h-11 font-semibold" onClick={onClose}>Back to Command Center</button>
    <h2 className="text-xl font-bold">Event sign-in QR code</h2><p className="font-semibold">{eventName}</p>
    <p>Print this QR for volunteers to open this event directly in REF-OS. They still enter their role code and create a profile if needed. It works for all divisions and stays the same for this event.</p>
    <p className="text-sm">For nominations without a profile, use the separate Staff submission QR / PDF tool.</p>
    {qr&&<img src={qr} alt="Event sign-in QR code" className="mx-auto w-64 max-w-full bg-white"/>}
    <a className="block break-all underline" href={url} target="_blank" rel="noreferrer">{url}</a>
    <div className="flex flex-wrap gap-3"><button disabled={busy||!qr} className="min-h-11 rounded-lg border px-4 disabled:opacity-50" onClick={()=>pdf(false)}>View printable PDF</button><button disabled={busy||!qr} className="min-h-11 rounded-lg border px-4 disabled:opacity-50" onClick={()=>pdf(true)}>Download printable PDF</button></div>
    {preview&&<><a href={preview} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline">Open PDF to print</a><iframe title="Event sign-in QR PDF" src={preview} className="h-[65vh] w-full rounded-lg border"/></>}
    {error&&<p role="alert" className="text-red-700">{error}</p>}
  </section></div>;
}
