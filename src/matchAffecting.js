// SG10: value each independent interaction before adding alliance totals.
export function pinInteractionPoints(count) {
 if (!Number.isSafeInteger(count) || count < 0) throw new Error('Enter whole, non-negative pin counts.');
 return count >= 4 ? 50 : count * 10;
}
export function calculateMatchAffecting(redScore, blueScore, redInteractions, blueInteractions) {
 if (![redScore,blueScore].every(n=>Number.isSafeInteger(n)&&n>=0)) throw new Error('Enter whole, non-negative scores for both alliances.');
 const redPoints=redInteractions.reduce((sum,n)=>sum+pinInteractionPoints(n),0);
 const bluePoints=blueInteractions.reduce((sum,n)=>sum+pinInteractionPoints(n),0);
 return comparePoints(redScore,blueScore,redPoints,bluePoints);
}

function comparePoints(redScore,blueScore,redPoints,bluePoints) {
 const redCheck=redScore-redPoints,blueCheck=blueScore-bluePoints;
 const before=Math.sign(redScore-blueScore),after=Math.sign(redCheck-blueCheck);
 const changed=before!==after;
 const simultaneousTie=changed&&after===0&&redPoints>0&&bluePoints>0;
 return {redPoints,bluePoints,redCheck,blueCheck,before,after,simultaneousTie,redAffecting:redPoints>0&&(after<before||simultaneousTie),blueAffecting:bluePoints>0&&(after>before||simultaneousTie),affecting:changed};
}
// Q&A 3250 / 3249: only previously Placed pins removed from neutral goals count.
export function sg10InteractionPoints(interaction) {
 if (!['neutral','own_goal','failed_attempt'].includes(interaction.kind)) throw new Error('Choose an SG10 interaction category.');
 const points=pinInteractionPoints(interaction.pins);
 return interaction.kind==='neutral'?points:0;
}
export function calculateSg10Match({redScore,blueScore,robots,elimination}) {
 const valued=robots.map(robot=>({...robot,points:robot.interactions.reduce((total,i)=>total+sg10InteractionPoints(i),0)}));
 const sides=color=>valued.filter(r=>r.color===color);
 const total=color=>sides(color).reduce((sum,r)=>sum+r.points,0);
 calculateMatchAffecting(redScore,blueScore,[],[]); // Validate scores.
 // Keep point totals separate from pin counts: 40 points is not a 4-pin interaction.
 const compare=(redPoints,bluePoints)=>comparePoints(redScore,blueScore,redPoints,bluePoints);
 if(elimination)return {...compare(total('red'),total('blue')),robots:valued,elimination:true};
 const evaluated=valued.map(robot=>{
  const opposing=sides(robot.color==='red'?'blue':'red').filter(r=>r.points>0);
  const checks=(opposing.length?opposing:[{team:'No opposing SG10 violation',points:0}]).map(other=>{
   const calculated=robot.color==='red'?compare(robot.points,other.points):compare(other.points,robot.points);
   return {...calculated,opponent:other.team,affecting:robot.points>0&&calculated[`${robot.color}Affecting`]};
  });
  const review=robot.points>0&&opposing.length>0;
  return {...robot,checks,review,affecting:!review&&checks.every(c=>c.affecting)};
 });
 // The supplied answers do not explicitly resolve cross-alliance qualification checks.
 // Show the checks for Head Referee review instead of inventing an alliance total.
 return {elimination:false,robots:evaluated,affecting:evaluated.some(r=>r.affecting),review:evaluated.some(r=>r.review)};
}
