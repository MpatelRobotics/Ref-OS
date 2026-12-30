import {supabase} from './supabaseClient';
export async function loadSkillsQueue(eventId) {
 const {data,error}=await supabase.rpc('skills_queue_snapshot',{p_event:eventId});
 if(error)throw new Error(error.message);return data;
}
export async function updateSkillsQueue(eventId,field,action,by,team='') {
 const {error}=await supabase.rpc('skills_queue_action',{p_event:eventId,p_field:field.field_name,p_action:action,p_by:by,p_team:team,p_version:field.version??null});
 if(error)throw new Error(error.message);
}
export function readySkillsFields(fields) {
 return fields.filter(f=>f.status==='available').sort((a,b)=>Date.parse(a.available_since)-Date.parse(b.available_since)||a.field_name.localeCompare(b.field_name));
}

export async function configureSkillsField(eventId,field,by,referee=null) {
 const {error}=await supabase.rpc('skills_queue_configure',{p_event:eventId,p_field:field.field_name,p_by:by,p_ref:referee||null,p_version:field.version??null});
 if(error)throw new Error(error.message);
}

export async function setSkillsQueueAutomatic(eventId,enabled,by) {
 const {error}=await supabase.rpc('skills_queue_set_automatic',{p_event:eventId,p_enabled:enabled,p_by:by});
 if(error)throw new Error(error.message);
}

export async function setSkillsQueueClosing(eventId,closesAt,timeZone) {
 const {error}=await supabase.rpc('skills_queue_set_closing',{p_event:eventId,p_closes_at:closesAt,p_time_zone:timeZone});
 if(error)throw new Error(error.message);
}

export async function setSkillsQueueInterval(eventId,seconds) {
 const {error}=await supabase.rpc('skills_queue_set_interval',{p_event:eventId,p_seconds:seconds});
 if(error)throw new Error(error.message);
}
