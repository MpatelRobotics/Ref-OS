// Original quick-reference summaries; the linked official manual controls rulings.
export const AIR_MANUAL = 'https://manuals.vex.com/air/pick-and-drop/v1.2/';
export const AIR_QA = 'https://events.vex.com/faqs/54/printable';
const groups = [
 ['Scoring','rules','SC',[
  'Assess final positions','Count tunnel passes live','Visual referee decisions','Pole scoring criteria','Tower scoring criteria','Drop-zone scoring criteria','Cargo support criteria','Wildcard object colors','Tunnel traversal criteria','Platform landing criteria','Obstacle bonus criteria','Goal bonus criteria','Use announced scoring system']],
 ['Game','rules','SG',['Starting setup','Objects remain inside','Unlimited object possession']],
 ['Safety','rules','S',['Prevent unsafe flight','Adult supervision','Contain drone flight','Protect eyes','Propeller contact restrictions','Secure controller tether','Maintain flight separation']],
 ['Conduct','rules','G',['Respectful participation','Student-led work','Reasonable judgment','Eligibility and releases','Accidental versus deliberate breaches']],
 ['Gameplay','rules','GG',[
  'Flight-station responsibilities','Attend assigned matches','Arrive flight-ready','Fitness for flight','Restricted field entry',null,'Replay eligibility','Disqualification effects','End-of-match hover','Recover only after prop-lock','Permitted midflight handling','Automatic timeout conditions']],
 ['Drone Skills','skills','DSC',['Baseline rules apply','Single-drone participation','Skills scoring exceptions','Skills starting setup','Recovery without clock stoppage','Pilot-controlled flight','Code-only flight','Record remaining time']],
 ['Drone inspection','robot','D',['Team-owned aircraft','Permitted equipment','Current firmware','Inspection approval','Single installed battery','Single fitted module','Visible status light','Aircraft identification','Controller identification','Decorative modifications','Undamaged flight hardware']],
 ['Tournament','event','T',['Referee decision authority','Referee qualifications','Immediate appeals','Organizer responsibilities','Field tolerances','Field repairs','Consistent fields','Official schedule','Equal qualifying opportunities','Round-specific scoring systems','Qualification averages','Ranking tie resolution','Partner selection','Finals advancement','Finals outcomes','Finals rematch limits','Skills scheduling','Consistent skills fields','Skills system A','Skills standings','League participation']],
 ['Leagues','leagues','L',['Multi-session competition','Session structure','Session inspections','Continuing round sequence','League standings','League skills results','Final league session']],
];
export const AIR_RULES = groups.flatMap(([category,section,prefix,descriptions])=>descriptions.flatMap((desc,index)=>desc?[{code:`${prefix}${index+1}`,desc,category,source:`${AIR_MANUAL}${section}/`}]:[]));
