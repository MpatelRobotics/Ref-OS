export const eventMapColors={today:'#15803d',upcoming:'#1d4ed8',past:'#64748b',unknown:'#7c3aed',archived:'#92400e'};
export function mapEventStatus(event,today=new Date().toISOString().slice(0,10)) {
 if(event.archivedAt)return 'archived';
 const start=String(event.eventStart||'').slice(0,10),end=String(event.eventEnd||event.eventStart||'').slice(0,10);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(start))return 'unknown';
 return today<start?'upcoming':today>end?'past':'today';
}
export function validMapLocation(value){return value&&typeof value.latitude==='number'&&typeof value.longitude==='number'&&Number.isFinite(value.latitude)&&Number.isFinite(value.longitude)&&Math.abs(value.latitude)<=90&&Math.abs(value.longitude)<=180&&(value.latitude!==0||value.longitude!==0);}
export function groupMapLocations(events,locations){
 const groups=new Map();
 for(const event of events){const location=locations[event.vexEventCode];if(!validMapLocation(location))continue;
  const key=`${location.latitude}:${location.longitude}`;
  if(!groups.has(key))groups.set(key,{latitude:location.latitude,longitude:location.longitude,events:[]});
  groups.get(key).events.push(event);
 }
 return [...groups.values()];
}

export function projectGlobe(latitude,longitude,centerLatitude,centerLongitude){
 const rad=Math.PI/180,lat=latitude*rad,lon=(longitude-centerLongitude)*rad,center=centerLatitude*rad;
 return {x:Math.cos(lat)*Math.sin(lon),y:Math.cos(center)*Math.sin(lat)-Math.sin(center)*Math.cos(lat)*Math.cos(lon),z:Math.sin(center)*Math.sin(lat)+Math.cos(center)*Math.cos(lat)*Math.cos(lon)};
}
