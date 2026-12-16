export const judgeNoteDraftKey=({userId,eventId,sessionId,divisionId,matchRef,contextType,editId})=>userId?`refos:judge-note-draft:v1:${JSON.stringify([userId,eventId,sessionId||null,divisionId||0,editId||null,editId?null:contextType||'match',editId?null:matchRef||''])}`:null;
export function readJudgeNoteDraft(key,storage){
 if(!key)return null;
 try{const draft=JSON.parse((storage||globalThis.localStorage).getItem(key)||'null');return draft?.version===1&&typeof draft.note==='string'&&draft.note.length<=8000&&typeof draft.team==='string'&&draft.details&&typeof draft.details==='object'&&!Array.isArray(draft.details)&&Object.values(draft.details).every(value=>typeof value==='string')?draft:null;}catch{return null;}
}
export function saveJudgeNoteDraft(key,draft,storage){
 if(!key)throw Error('Sign in before saving a private draft.');
 (storage||globalThis.localStorage).setItem(key,JSON.stringify({...draft,version:1,savedAt:new Date().toISOString()}));
}
export function clearJudgeNoteDraft(key,storage){if(key)(storage||globalThis.localStorage).removeItem(key);}
