import {supabase} from './supabaseClient';
export async function loadSkillsQueue(eventId) {
 const {data,error}=await supabase.rpc('skills_queue_snapshot',{p_event:eventId});
 if(error)throw new Error(error.message);return data;
}
export async function updateSkillsQueue(eventId,field,action,by,team='') {
 const {error}=await supabase.rpc('skills_queue_action',{p_event:eventId,p_field:field.field_name,p_action:action,p_by:by,p_team:team,p_version:field.version??null});
 if(error)throw new Error(error.message);
}
export function readySkillsFields(fields,now=Date.now()) {
 return fields.filter(f=>f.status==='available'&&now-Date.parse(f.heartbeat)<90000).sort((a,b)=>Date.parse(a.available_since)-Date.parse(b.available_since)||a.field_name.localeCompare(b.field_name));
}
