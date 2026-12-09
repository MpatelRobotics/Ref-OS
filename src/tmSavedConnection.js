const key = eventId => eventId ? `refosTmConnection:${eventId}` : null;
// Connection secrets stay in this browser/pane; never in shared event settings.
export function readTmConnection(eventId) {
  try {
    const saved=JSON.parse(localStorage.getItem(key(eventId)) || 'null');
    return key(eventId) && typeof saved?.address==='string' && typeof saved?.apiKey==='string' ? saved : null;
  } catch { return null; }
}
export function saveTmConnection(eventId,{address,apiKey}) {
  if(!key(eventId)||!address?.trim()||!apiKey?.trim())return false;
  try {localStorage.setItem(key(eventId),JSON.stringify({address:address.trim(),apiKey:apiKey.trim()}));return true;}catch{return false;}
}
export function forgetTmConnection(eventId) {
  try {if(key(eventId))localStorage.removeItem(key(eventId));}catch{}
}
