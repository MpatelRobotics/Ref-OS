import {normalizeCode} from './lookup.js';
export function mapVenue(event) {
 const location=event.location||{};
 const coordinate=value=>value!==null&&value!==undefined&&String(value).trim()!==''?Number(value):NaN;
 const latitude=coordinate(location.coordinates?.lat??location.coordinates?.latitude??location.latitude);
 const longitude=coordinate(location.coordinates?.lon??location.coordinates?.lng??location.coordinates?.longitude??location.longitude);
 const valid=Number.isFinite(latitude)&&Number.isFinite(longitude)&&Math.abs(latitude)<=90&&Math.abs(longitude)<=180&&(latitude!==0||longitude!==0);
 const text=value=>typeof value==='string'?value.trim().slice(0,300):'';
 return {code:text(event.sku).toUpperCase(),latitude:valid?latitude:null,longitude:valid?longitude:null,location:['venue','address_1','address_2','city','region','postcode','country'].map(key=>text(location[key])).filter(Boolean).join(', '),start:text(event.start),end:text(event.end)};
}
export async function developerEventMap(body,client,token,fetcher=fetch) {
 const permission=await client.rpc('refos_is_developer');
 if(permission.error||permission.data!==true)return {status:403,body:{error:'Developer access required.'}};
 if(!Array.isArray(body.codes)||body.codes.length>15)return {status:400,body:{error:'Choose up to 15 event codes per lookup.'}};
 let codes;try{codes=[...new Set(body.codes.map(normalizeCode))];}catch{return {status:400,body:{error:'Enter valid VEX event codes.'}};}
 if(!codes.length)return {status:200,body:{locations:[]}};
 if(!token)return {status:503,body:{error:'VEX event lookup is not configured.'}};
 const url=new URL('https://events.vex.com/api/v2/events');
 codes.forEach(code=>url.searchParams.append('sku[]',code));url.searchParams.set('per_page','250');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
  const response=await fetcher(url,{headers:{Authorization:`Bearer ${token}`,Accept:'application/json'},signal:controller.signal,redirect:'error'});
  if(!response.ok)return {status:502,body:{error:'Could not retrieve map locations from VEX Events. Try again.'}};
  const data=await response.json();if(!Array.isArray(data.data))return {status:502,body:{error:'VEX returned incomplete map locations.'}};
  return {status:200,body:{locations:codes.map(code=>{const found=data.data.filter(e=>String(e.sku||'').toUpperCase()===code);return found.length===1?mapVenue(found[0]):{code,latitude:null,longitude:null,location:''};})}};
 }finally{clearTimeout(timer);}
}
