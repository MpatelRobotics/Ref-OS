import {supabase} from './supabaseClient';
export async function listPairedEvents(eventId){
 const {data,error}=await supabase.rpc('list_paired_referee_events',{p_event:eventId});if(error)throw error;
 return (data||[]).map(row=>({id:row.event_id,name:row.event_name}));
}
export async function setPairedEvent(eventId,partnerId=null,adminCode=''){
 const {error}=await supabase.rpc('set_paired_referee_event',{p_event:eventId,p_partner:partnerId,p_admin_code:adminCode||null});if(error)throw error;
 window.dispatchEvent(new Event('refos-event-pairing-changed'));
}
