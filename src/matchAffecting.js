// SG10: value each independent interaction before adding alliance totals.
export function pinInteractionPoints(count) {
 if (!Number.isSafeInteger(count) || count < 0) throw new Error('Enter whole, non-negative pin counts.');
 return count >= 4 ? 50 : count * 10;
}
export function calculateMatchAffecting(redScore, blueScore, redInteractions, blueInteractions) {
 if (![redScore,blueScore].every(n=>Number.isSafeInteger(n)&&n>=0)) throw new Error('Enter whole, non-negative scores for both alliances.');
 const redPoints=redInteractions.reduce((sum,n)=>sum+pinInteractionPoints(n),0);
 const bluePoints=blueInteractions.reduce((sum,n)=>sum+pinInteractionPoints(n),0);
 const redCheck=redScore-redPoints,blueCheck=blueScore-bluePoints;
 const before=Math.sign(redScore-blueScore),after=Math.sign(redCheck-blueCheck);
 return {redPoints,bluePoints,redCheck,blueCheck,before,after,redAffecting:redPoints>0&&after<before,blueAffecting:bluePoints>0&&after>before,affecting:before!==after};
}
