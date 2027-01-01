export const ROBOT_PHOTO_SLOTS = [{key:'front',label:'Front'},{key:'side',label:'Side'},{key:'back',label:'Back'},{key:'top',label:'Top'},{key:'tag',label:'Inspection Tag'},{key:'lexan',label:'Lexan Diagram'}];
export const DEFAULT_REQUIRED_ROBOT_PHOTOS = ['front','side','back','tag'];
export function normalizeRequiredRobotPhotos(value){return Array.isArray(value)?ROBOT_PHOTO_SLOTS.filter(s=>value.includes(s.key)).map(s=>s.key):[...DEFAULT_REQUIRED_ROBOT_PHOTOS];}
export const OPTIONAL_REFERENCE_PHOTOS = [{key:'ziptie',label:'Zip tie / wall start'},{key:'configuration',label:'Configurations / add-ons'}];
export function robotPhotoSlots(required,isIQ=false){const keys=normalizeRequiredRobotPhotos(required);return [...ROBOT_PHOTO_SLOTS.filter(s=>!isIQ||s.key!=='lexan'||keys.includes('lexan')).map(s=>({...s,required:keys.includes(s.key)})).sort((a,b)=>Number(b.required)-Number(a.required)),...OPTIONAL_REFERENCE_PHOTOS.map(slot=>({...slot,required:false}))];}

export function normalizeRobotPhotoDisplay(value={}) {
 return {showOptionalViews:value?.showOptionalViews!==false,showZipTie:value?.showZipTie!==false,showConfigurations:value?.showConfigurations!==false};
}
