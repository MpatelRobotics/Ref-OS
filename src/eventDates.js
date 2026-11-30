// VEX dates are calendar dates; avoid shifting them through the viewer's timezone.
export function formatLinkedEventDates(code,start,end) {
 if(!code)return '';
 const parse=value=>{
  const date=String(value||'').slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
  const result=new Date(date+'T12:00:00Z');
  return !Number.isNaN(result.getTime())&&result.toISOString().slice(0,10)===date?result:null;
 };
 const first=parse(start),last=parse(end);
 if(!first)return '';
 const format=date=>new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(date);
 return last&&last>first?`${format(first)} – ${format(last)}`:format(first);
}
