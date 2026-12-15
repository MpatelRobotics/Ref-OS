export const EVENT_ROLE_LABELS = Object.freeze({admin:'Admin',ref:'Referee',judge:'Judge Advisor',inspection:'Inspection',emcee:'Emcee',division_manager:'Division Manager',skills_display:'Skills Display'});
export function eventUiRole(role){const value=String(role||'').trim().toLowerCase();return value==='admin'?'ref':Object.hasOwn(EVENT_ROLE_LABELS,value)?value:'ref';}
