import {localInterviewTime,interviewTimeToUTC} from './interviewSchedule.js';
export const localSkillsClosingTime = localInterviewTime;
export function skillsClosingTimeToUTC(value,zone) {
 try{return interviewTimeToUTC(value,zone);}catch(error){throw Error(error.message.replace(/interview time/g,'closing time'));}
}
export function skillsClosingNotice(value,now=Date.now()) {
 if(!value?.closesAt||!Number.isFinite(Date.parse(value.closesAt)))return null;
 try{return {closed:now>=Date.parse(value.closesAt),remainingSeconds:Math.max(0,Math.ceil((Date.parse(value.closesAt)-now)/1000)),urgent:now<Date.parse(value.closesAt)&&Date.parse(value.closesAt)-now<300000,critical:now<Date.parse(value.closesAt)&&Date.parse(value.closesAt)-now<120000,finalMinute:now<Date.parse(value.closesAt)&&Date.parse(value.closesAt)-now<60000,when:new Intl.DateTimeFormat(undefined,{timeZone:value.timeZone||'UTC',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'}).format(new Date(value.closesAt))};}catch{return null;}
}

export function formatSkillsClosingCountdown(seconds) {
 const total=Math.max(0,Math.ceil(seconds));
 return [Math.floor(total/3600),Math.floor(total/60)%60,total%60].map(value=>String(value).padStart(2,'0')).join(':');
}
