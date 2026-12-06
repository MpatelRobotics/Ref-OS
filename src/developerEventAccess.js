// Only the server's verified Developer session may promote an event sign-in.
export async function resolveDeveloperEventAccess(eventId,access,{hasDeveloperSession,openDeveloperEvent}){
 if(access?.globalAdmin)return access;
 if(access?.role==='admin'&&(access.developer===true||access.developer==='NJ'||access.developer==='REF-OS'))return access;
 const scope=await hasDeveloperSession();
 if(!scope)return access;
 await openDeveloperEvent(eventId);
 return {...access,role:'admin',developer:scope === 'NJ' ? 'NJ' : scope === 'REF-OS' ? 'REF-OS' : true};
}
