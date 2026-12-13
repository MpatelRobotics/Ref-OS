// Normalize explicit team identities only; never infer ranks from array order.
export function tmRankingIdentity(row, number) {
 if(!row||typeof row!=='object')return null;
 const rank=typeof row.rank==='string'&&/^\d+$/.test(row.rank.trim())?Number(row.rank.trim()):row.rank;
 if(!Number.isSafeInteger(rank)||rank<1)return null;
 const identify=value=>number(value&&typeof value==='object'?(value.number??value.teamNumber):value);
 const candidates=[];
 for(const members of [row.alliance?.teams,row.teams]) {
  if(members===undefined)continue;
  if(!Array.isArray(members)||members.length!==1)return null;
  const team=identify(members[0]);if(!team)return null;candidates.push(team);
 }
 for(const value of [row.team,row.number,row.teamNumber,row.alliance?.team]) {
  if(value===undefined||value===null)continue;
  const team=identify(value);if(!team)return null;candidates.push(team);
 }
 if(!candidates.length||new Set(candidates).size!==1)return null;
 return {number:candidates[0],rank};
}
