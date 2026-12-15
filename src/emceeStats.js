import {supabase} from './supabaseClient';
import {createEmceeStatsStore} from './emceeStatsCache.js';
let database;
const db=()=>database||(database=new Promise((resolve,reject)=>{const req=indexedDB.open('refos-emcee-stats',1);req.onupgradeneeded=()=>req.result.createObjectStore('stats');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);}).catch(error=>{database=null;throw error;}));
async function disk(key,data){const database=await db();return new Promise((resolve,reject)=>{const tx=database.transaction('stats',data===undefined?'readonly':'readwrite'),store=tx.objectStore('stats');let result;const req=data===undefined?store.get(key):store.put(data,key);req.onsuccess=()=>{result=req.result;};tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}
const store=createEmceeStatsStore({read:key=>disk(key),write:(key,data)=>disk(key,data),request:async body=>{
 const {data,error}=await supabase.functions.invoke('vex-event-lookup',{body});
 if(error){let message='Season stats are unavailable. Check your connection and try again.';try{const body=await error.context?.json();if(typeof body?.error==='string')message=body.error;}catch{}throw Error(message);}
 if(body.action==='emcee-preload'){if(!Array.isArray(data?.teams))throw Error('Saved season stats are unavailable.');}
 else if(!data||(!data.unavailable&&(!data.number||!data.season)))throw Error('Season stats are incomplete. Try again later.');
 return data;
}});
export const loadEmceeTeamStats=store.load,peekEmceeTeamStats=store.peek,subscribeEmceeTeamStats=store.subscribe,preloadEmceeTeamStats=store.preload;
