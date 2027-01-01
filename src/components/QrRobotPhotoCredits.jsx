import React,{useEffect,useState} from 'react';
import {supabase} from '../supabaseClient.js';
export default function QrRobotPhotoCredits({eventId,team}) {
 const [rows,setRows]=useState([]);
 useEffect(()=>{let live=true;setRows([]);supabase.from('qr_inspection_uploads').select('id,angle,full_name,nickname,created_at').eq('event_id',eventId).eq('team',team).order('created_at',{ascending:false}).limit(100).then(({data})=>{if(live)setRows(data||[]);});return()=>{live=false;};},[eventId,team]);
 if(!rows.length)return null;
 return <details className="my-3 rounded-xl border p-3"><summary className="min-h-11 cursor-pointer font-semibold">QR inspection upload history</summary><ul className="space-y-2 text-sm">{rows.map(r=><li key={r.id}><b>{r.angle}</b>: {r.full_name}{r.nickname!==r.full_name?` (${r.nickname})`:''} - {new Date(r.created_at).toLocaleString()}</li>)}</ul></details>;
}
