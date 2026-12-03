// UI identity comes from server-verified membership, never from the typed code.
export const isFullDeveloper=value=>value===true||value==='REF-OS';
export const fixedDeveloperIdentity=value=>value==='REF-OS'
 ?{nickname:'REF-OS',fullName:'REF-OS',phone:''}
 :{nickname:'Maharshi',fullName:'Maharshi Patel',phone:''};
