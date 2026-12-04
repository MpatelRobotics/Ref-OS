// Keep automatic profiles separate from saved edits and explicit directory removals.
export const REFOS_CONTACT=Object.freeze({name:'REF-OS',person:'Maharshi Patel',role:'Developer',phone:'732-850-5961',email:'refos.app@gmail.com',instagram:'refos.fyi',discord:'mpatel_ref',_volunteerUserId:'refos-service',_permanent:true});
export function withPermanentRefosContact(contacts=[]){
 return [{...REFOS_CONTACT},...contacts.filter(contact=>volunteerDirectoryKey(contact)!=='refos-service'&&!(contact.name==='REF-OS'&&contact.role==='Developer'))];
}
export function directoryState(value,legacy=[]) {
 return Array.isArray(value)?{contacts:value,hiddenVolunteerIds:[]}:
 value&&Array.isArray(value.contacts)?{contacts:value.contacts,hiddenVolunteerIds:value.hiddenVolunteerIds||[]}:
 {contacts:legacy,hiddenVolunteerIds:[]};
}
export function volunteerDirectoryKey(contact) {
 return String(contact._volunteerUserId||contact.nickname||'').trim().toLowerCase();
}
export function buildContactDirectory(value,profiles,legacy=[]) {
 const {contacts,hiddenVolunteerIds}=directoryState(value,legacy);
 const hidden=new Set(hiddenVolunteerIds),overrides=new Set(contacts.map(volunteerDirectoryKey).filter(Boolean));
 return [...contacts.filter(c=>!hidden.has(volunteerDirectoryKey(c))),...profiles.filter(p=>{
  const key=String(p.userId||p.nickname||'').trim().toLowerCase();return key&&!hidden.has(key)&&!overrides.has(key);
 }).map(p=>({role:p.role||'Volunteer',name:p.fullName||p.nickname||'Volunteer',nickname:p.nickname||'',phone:p.phone||'',email:'',location:'',notes:'',_volunteerUserId:p.userId||''}))];
}
export function saveContactDirectory(value,contacts,removedVolunteerIds=[]) {
 return {version:2,contacts,hiddenVolunteerIds:[...new Set([...directoryState(value).hiddenVolunteerIds,...removedVolunteerIds])].filter(id=>!contacts.some(c=>volunteerDirectoryKey(c)===id))};
}
