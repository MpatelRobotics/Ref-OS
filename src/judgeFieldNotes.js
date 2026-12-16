import {supabase} from './supabaseClient';
export async function submitJudgeFieldNote(row){
 const {data,error}=await supabase.rpc('submit_judge_field_note_form',{p_id:row.id,p_event:row.eventId,p_session:row.sessionId||null,p_division:row.divisionId||0,p_team:row.team,p_submitter:row.submitter,p_match_ref:row.matchRef||null,p_sentiment:row.sentiment,p_note:row.note,p_context:row.contextType||'match',p_form:row.formDetails||{}});
 if(error)throw error;return data;
}
export async function listJudgeFieldNotes({eventId,sessionId}){
 let query=supabase.from('judge_field_notes').select('id,team,created_by,submitted_by,match_ref,context_type,sentiment,note,created_at,division_id,form_details').eq('event_id',eventId);
 query=sessionId?query.eq('session_id',sessionId):query.is('session_id',null);
 const {data,error}=await query.order('created_at',{ascending:false});if(error)throw error;return data||[];
}
