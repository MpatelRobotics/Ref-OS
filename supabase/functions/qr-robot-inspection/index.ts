import {createClient} from 'https://esm.sh/@supabase/supabase-js@2';
const cors={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS'};
const reply=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...cors,'Content-Type':'application/json','Cache-Control':'no-store'}});
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const angles=['front','back','side','top','tag','lexan','other'];
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response('ok',{headers:cors});
 if(req.method!=='POST')return reply({error:'Use POST.'},405);
 try{
  const authorization=req.headers.get('Authorization')||'';
  if(!authorization.startsWith('Bearer '))return reply({error:'Open inspection again to sign in.'},401);
  const auth=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_ANON_KEY')!,{global:{headers:{Authorization:authorization}}});
  const {data:identity,error:authError}=await auth.auth.getUser();
  if(authError||!identity.user)return reply({error:'Open inspection again to sign in.'},401);
  if(Number(req.headers.get('content-length')||0)>2200000)return reply({error:'Picture is too large.'},413);
  const raw=await req.text();if(raw.length>2200000)return reply({error:'Picture is too large.'},413);
  const body=JSON.parse(raw),eventId=String(body.eventId||'').toLowerCase(),user=identity.user.id;
  if(!uuid.test(eventId))return reply({error:'Open a valid event QR code.'},400);
  const db=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
  const {data:event,error:eventError}=await db.from('events').select('id,name,format:event_format').eq('id',eventId).is('archived_at',null).maybeSingle();
  if(eventError)throw eventError;if(!event)return reply({error:'This event is unavailable.'},404);
  let membership:any=null;
  if(body.embedded){const result=await db.from('event_members').select('role').eq('event_id',eventId).eq('user_id',user).maybeSingle();if(result.error)throw result.error;membership=result.data;if(!membership)return reply({error:'Sign in to this event before opening Robots.'},403);}
  if(body.action==='close'){
   const {error}=await db.from('qr_inspection_profiles').update({closed_at:new Date().toISOString()}).eq('event_id',eventId).eq('user_id',user);if(error)throw error;
   return reply({ok:true});
  }
  if(body.action==='register'){
   const fullName=String(body.profile?.fullName||'').trim(),nickname=String(body.profile?.nickname||fullName).trim(),phone=String(body.profile?.phone||'').trim();
   if((body.embedded?!fullName:!/^\S+\s+\S/.test(fullName))||fullName.length>120||!nickname||nickname.length>120||phone.length>40)return reply({error:'Enter your first and last name and a valid optional nickname or phone number.'},400);
   const {error}=await db.from('qr_inspection_profiles').upsert({event_id:eventId,user_id:user,full_name:fullName,nickname,phone,closed_at:null,updated_at:new Date().toISOString()},{onConflict:'event_id,user_id'});if(error)throw error;
  }
  const {data:profile,error:profileError}=await db.from('qr_inspection_profiles').select('id,full_name,nickname,phone').eq('event_id',eventId).eq('user_id',user).is('closed_at',null).maybeSingle();if(profileError)throw profileError;
  if(!profile){if(body.action==='load')return reply({event,profile:null});return reply({error:'Create your inspection profile first.'},403);}
  let sessionId:string|null=null;
  if(event.format==='league'){
   const {data:session,error}=await db.from('league_sessions').select('id').eq('event_id',eventId).eq('status','active').maybeSingle();if(error)throw error;sessionId=session?.id||null;
  }
  let canUpload=!body.embedded||['ref','admin','inspection','division_manager'].includes(membership.role);
  if(body.embedded&&event.format==='league'&&Object.prototype.hasOwnProperty.call(body,'sessionId')){
   const requested=String(body.sessionId||'');
   if(!uuid.test(requested))return reply({error:'Choose a league session.'},400);
   const {data:working,error}=await db.from('league_sessions').select('id,status').eq('event_id',eventId).eq('id',requested).maybeSingle();if(error)throw error;if(!working)return reply({error:'League session unavailable.'},400);
   sessionId=working.id;canUpload=canUpload&&working.status==='active';
  }
  let eliminationQuery=db.from('matches').select('red,blue,division_id').eq('event_id',eventId).in('phase',['r16','qf','sf','final']);
  eliminationQuery=sessionId?eliminationQuery.eq('session_id',sessionId):eliminationQuery.is('session_id',null);
  const {data:eliminationMatches,error:matchError}=await eliminationQuery;if(matchError)throw matchError;
  const eliminationDivisions=[...new Set((eliminationMatches||[]).map(m=>Number(m.division_id||0)))].sort((a,b)=>a-b).map(id=>({id,name:id?`Division ${id}`:'Main division'}));
  const stage=body.stage==='elimination'?'elimination':'regular',divisionId=Number(body.divisionId??eliminationDivisions[0]?.id??0);
  if(!Number.isSafeInteger(divisionId)||divisionId<0||divisionId>2147483647)return reply({error:'Choose a valid division.'},400);
  const selectedTeams=new Set((eliminationMatches||[]).filter(m=>Number(m.division_id||0)===divisionId).flatMap(m=>[...(m.red||[]),...(m.blue||[])]));
  const anglePrefix=stage==='elimination'?`elim_d${divisionId}_`:'';
  const {data:settings,error:settingsError}=await db.from('event_settings').select('key,value').eq('event_id',eventId).in('key',['robot_photo_requirements','competition_program','robot_photo_generation']);if(settingsError)throw settingsError;
  const config=Object.fromEntries((settings||[]).map(s=>[s.key,s.value]));
  if(['load','register'].includes(body.action)){
   const {data:teams,error}=await db.from('teams').select('number,name,organization,photo_paths').eq('event_id',eventId).order('number');if(error)throw error;
   const roster=(teams||[]).filter(t=>stage!=='elimination'||selectedTeams.has(t.number)).map(t=>{const prefix=`${eventId}/team/${t.number}/${sessionId?`s-${sessionId}/`:''}${anglePrefix}`;const paths=(t.photo_paths||[]).filter((p:string)=>p.startsWith(prefix)&&/^(front|back|side|top|tag|lexan|other)-[^/]+\.(webp|jpg|jpeg)$/i.test(p.slice(prefix.length)));const frontPath=[...paths].reverse().find((p:string)=>p.slice(prefix.length).startsWith('front-'));return {number:t.number,name:t.name,organization:t.organization,photoCount:paths.length,frontPath};});
   const frontPaths=[...new Set(roster.map(t=>t.frontPath).filter(Boolean))] as string[];
   const signed=frontPaths.length?await db.storage.from('robot-photos').createSignedUrls(frontPaths,3600):{data:[],error:null};
   const frontUrls=new Map((signed.data||[]).filter(p=>p.signedUrl).map(p=>[p.path,p.signedUrl]));
   const previews=roster.map(({frontPath,...team})=>({...team,frontPhotoUrl:frontUrls.get(frontPath)||null}));
   return reply({event,profile:{fullName:profile.full_name,nickname:profile.nickname,phone:profile.phone},teams:previews,canUpload,sessionId,stage,divisionId,eliminationDivisions,hasEliminations:eliminationDivisions.length>0,required:config.robot_photo_requirements?.required,photoDisplay:config.robot_photo_requirements,program:config.competition_program?.program});
  }
  const number=String(body.team||'').trim().toUpperCase();
  const {data:team,error:teamError}=await db.from('teams').select('number,name,photo_paths').eq('event_id',eventId).eq('number',number).maybeSingle();if(teamError)throw teamError;if(!team)return reply({error:'Choose a team in this event.'},400);
  if(stage==='elimination'&&!selectedTeams.has(number))return reply({error:'This team has no elimination match in the selected division.'},400);

  if(['reference','set-reference'].includes(body.action)){
   if(stage!=='regular')return reply({error:'Configuration notes belong to regular inspection.'},400);
   if(body.action==='set-reference'){
    if(!canUpload)return reply({error:'This role or league session is read-only.'},403);
    if(typeof body.flags?.zipTieWall!=='boolean'||typeof body.flags?.multiConfiguration!=='boolean'||!Number.isSafeInteger(body.version)||body.version<0)return reply({error:'Choose valid configuration options.'},400);
    const {data,error}=await db.rpc('save_qr_inspection_reference',{p_event:eventId,p_team:number,p_user:user,p_session:sessionId,p_zip:body.flags.zipTieWall,p_multi:body.flags.multiConfiguration,p_version:body.version});if(error)throw error;
    return reply({row:data});
   }
   let query=db.from('event_operations').select('id,version,payload').eq('event_id',eventId).eq('kind','robot-change').eq('division_id',0).contains('payload',{recordType:'robot-reference',team:number});
   query=sessionId?query.eq('session_id',sessionId):query.is('session_id',null);
   const {data,error}=await query.maybeSingle();if(error)throw error;
   return reply({row:data?{id:data.id,version:data.version,payload:{zipTieWall:data.payload?.zipTieWall===true,multiConfiguration:data.payload?.multiConfiguration===true}}:null});
  }
  const prefix=`${eventId}/team/${number}/${sessionId?`s-${sessionId}/`:''}${anglePrefix}`;
  if(body.action==='team'){
   const paths=(team.photo_paths||[]).filter((p:string)=>p.startsWith(prefix)&&/^(front|back|side|top|tag|lexan|other)-[^/]+\.(webp|jpg|jpeg)$/i.test(p.slice(prefix.length)));
   const {data:urls,error}=await db.storage.from('robot-photos').createSignedUrls(paths,3600);if(error&&paths.length)throw error;
   return reply({photos:(urls||[]).filter(p=>p.signedUrl).map(p=>({path:p.path,url:p.signedUrl,angle:p.path!.slice(prefix.length).split('-')[0]}))});
  }
  if(body.action!=='upload')return reply({error:'Unknown inspection action.'},400);
  if(!canUpload)return reply({error:'This event role or league session is read-only for robot pictures.'},403);
  if(event.format==='league'&&!sessionId)return reply({error:'Event leadership must start a league session before pictures can be added.'},400);
  if(body.sessionId!==sessionId)return reply({error:'The active league session changed. Refresh before uploading.'},409);
  const angle=String(body.angle||'');if(!angles.includes(angle))return reply({error:'Choose a robot view.'},400);
  const match=/^data:(image\/(?:webp|jpeg));base64,([A-Za-z0-9+/=]+)$/.exec(String(body.dataUrl||''));if(!match)return reply({error:'Upload a compressed robot photo.'},400);
  const bytes=Uint8Array.from(atob(match[2]),c=>c.charCodeAt(0));
  const valid=match[1]==='image/webp'?new TextDecoder().decode(bytes.slice(0,4))==='RIFF'&&new TextDecoder().decode(bytes.slice(8,12))==='WEBP':bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
  if(!valid||bytes.length>1572864)return reply({error:'Choose a valid robot picture under 1.5 MB.'},400);
  const uploadId=crypto.randomUUID(),path=`${prefix}${angle}-${uploadId}.${match[1]==='image/webp'?'webp':'jpg'}`;
  const {error:uploadError}=await db.storage.from('robot-photos').upload(path,bytes,{contentType:match[1],upsert:false});if(uploadError)throw uploadError;
  const {error:commitError}=await db.rpc('commit_qr_inspection_photo',{p_id:uploadId,p_event:eventId,p_team:number,p_user:user,p_session:sessionId,p_angle:anglePrefix+angle,p_path:path,p_generation:String(config.robot_photo_generation?.version||'0')});
  if(commitError){await db.storage.from('robot-photos').remove([path]);throw commitError;}
  return reply({ok:true,uploadedBy:profile.full_name});
 }catch(error){return reply({error:error&&typeof error==='object'&&'message' in error?String(error.message):'Could not complete inspection. Try again.'},400);}
});
