import {createClient} from '@supabase/supabase-js';
let client;
export function getRefClient(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)throw Error('REF is not configured. Ask the developer to check the deployment.');
 return client||(client=createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}}));
}
export async function rpc(client,name,args){const {data,error}=await client.rpc(name,args);if(error)throw Error(error.message||'Request failed.');return data;}
