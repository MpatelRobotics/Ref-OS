import {supabase} from './supabaseClient';
export const ROUGH_MODEL_NOTICE='Approximate model built with adjustable shapes. Not for inspection, measurement or rulings.';
export const newRoughPart=(id,shape='box')=>({id,name:shape==='box'?'Box':'Cylinder',shape,x:0,y:5,z:0,w:8,h:4,d:8,angle:0,color:'#64748b',visible:true});
export function defaultRoughModel(){
 const parts=[{...newRoughPart('chassis'),name:'Chassis',w:28,h:3,d:28,y:4,color:'#94a3b8'},
 ...[-1,1].flatMap(side=>[-1,1].map(end=>({...newRoughPart(`wheel-${side}-${end}`,'cylinder'),name:`${side<0?'Left':'Right'} ${end<0?'front':'back'} wheel`,x:side*15,y:4,z:end*10,w:3,h:8,d:8,color:'#334155'}))),
 {...newRoughPart('frame'),name:'Frame',x:0,y:10,z:9,w:25,h:9,d:2,color:'#cbd5e1'},
 {...newRoughPart('lift'),name:'Lift',x:0,y:18,z:6,w:4,h:20,d:3,color:'#64748b'},
 {...newRoughPart('intake','cylinder'),name:'Intake',x:0,y:7,z:-15,w:24,h:5,d:5,color:'#b91c1c'}];
 return {version:1,parts,references:{front:'',back:'',left:'',right:''}};
}
const clamp=(n,min,max,fallback)=>Number.isFinite(Number(n))?Math.min(max,Math.max(min,Number(n))):fallback;
export function normalizeRoughModel(input){
 const defaults=defaultRoughModel();
 if(!input||input.version!==1||!Array.isArray(input.parts))return defaults;
 const seen=new Set();
 const parts=input.parts.slice(0,40).map((p,index)=>{p=p&&typeof p==='object'?p:{};const id=/^[\w-]{1,60}$/.test(p?.id||'')?p.id:`part-${index}`;if(seen.has(id))return null;seen.add(id);return {...newRoughPart(id),name:String(p.name||'Part').slice(0,50),shape:p.shape==='cylinder'?'cylinder':'box',x:clamp(p.x,-60,60,0),y:clamp(p.y,-60,60,5),z:clamp(p.z,-60,60,0),w:clamp(p.w,1,60,8),h:clamp(p.h,1,60,4),d:clamp(p.d,1,60,8),angle:clamp(p.angle,-180,180,0),color:/^#[0-9a-f]{6}$/i.test(p.color||'')?p.color:'#64748b',visible:p.visible!==false};}).filter(Boolean);
 return {version:1,parts,references:Object.fromEntries(['front','back','left','right'].map(view=>[view,typeof input.references?.[view]==='string'?input.references[view].slice(0,500):'']))};
}
export async function loadRoughModel(eventId,team){const {data,error}=await supabase.from('robot_rough_models').select('config,updated_at').eq('event_id',eventId).eq('team',team).maybeSingle();if(error)throw error;return data;}
export async function saveRoughModel(eventId,team,config,expected){
 const row={event_id:eventId,team,config:normalizeRoughModel(config),updated_at:new Date().toISOString()};
 const query=expected?supabase.from('robot_rough_models').update(row).eq('event_id',eventId).eq('team',team).eq('updated_at',expected):supabase.from('robot_rough_models').insert(row);
 const {data,error}=await query.select('updated_at').maybeSingle();
 if(error?.code==='23505'||!error&&!data)throw Error('Someone else saved this model. Reload saved model before saving your changes.');
 if(error)throw error;return data.updated_at;
}
