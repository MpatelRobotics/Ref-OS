import {supabase} from './supabaseClient.js';
let opening;
export async function qrInspectionRequest(eventId,action,extra={}) {
 if(!opening)opening=(async()=>{const {data,error}=await supabase.auth.getSession();if(error)throw error;if(!data.session){const result=await supabase.auth.signInAnonymously();if(result.error)throw result.error;}})().finally(()=>{opening=null;});
 await opening;
 const {data,error}=await supabase.functions.invoke('qr-robot-inspection',{body:{...extra,eventId,action}});
 if(error){let message;try{message=(await error.context.json()).error;}catch{}throw Error(message||'Could not connect to inspection. Check your connection and try again.');}
 if(data?.error)throw Error(data.error);return data;
}
