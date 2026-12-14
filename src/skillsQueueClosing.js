import {localInterviewTime,interviewTimeToUTC} from './interviewSchedule.js';
export const localSkillsClosingTime = localInterviewTime;
export function skillsClosingTimeToUTC(value,zone) {
 try{return interviewTimeToUTC(value,zone);}catch(error){throw Error(error.message.replace(/interview time/g,'closing time'));}
}
export function skillsClosingNotice(value,now=Date.now()) {
 if(!value?.closesAt||!Number.isFinite(Date.parse(value.closesAt)))return null;
 try{return {closed:now>=Date.parse(value.closesAt),when:new Intl.DateTimeFormat(undefined,{timeZone:value.timeZone||'UTC',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(new Date(value.closesAt))};}catch{return null;}
}
