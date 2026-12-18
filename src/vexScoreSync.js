const sameTeams=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&[...a].sort().join('|')===[...b].sort().join('|');
export function planScoreUpdates(matches,scores){
 const counts=new Map();for(const row of scores)counts.set(`${row.phase}:${row.num}`,(counts.get(`${row.phase}:${row.num}`)||0)+1);
 const updates=[];let skipped=0;
 for(const row of scores){
  const candidates=Object.values(matches).filter(m=>m.phase===row.phase&&Number(m.num)===Number(row.num));
  const existing=candidates[0];
  if(counts.get(`${row.phase}:${row.num}`)!==1||candidates.length!==1||!sameTeams(existing.red,row.red)||!sameTeams(existing.blue,row.blue)){skipped++;continue;}
  if(existing.redScore===row.redScore&&existing.blueScore===row.blueScore)continue;
  updates.push({existing,...row});
 }
 return {updates,skipped};
}

// Insert only unambiguous, complete schedules. Existing assignments are never replaced.
export function planMissingVexMatches(matches, rows, program='v5') {
 const existing = new Set(Object.values(matches).map(m => `${m.phase}:${m.num}`));
 const counts = new Map();
 for (const row of rows) counts.set(`${row.phase}:${row.num}`, (counts.get(`${row.phase}:${row.num}`) || 0) + 1);
 return rows.filter(row => !existing.has(`${row.phase}:${row.num}`) && counts.get(`${row.phase}:${row.num}`) === 1
  && ['practice','qual','r16','qf','sf','final'].includes(row.phase) && Number.isInteger(row.num) && row.num > 0
  && Array.isArray(row.red) && Array.isArray(row.blue) && (['iq','air'].includes(program) ? ['practice','qual','final'].includes(row.phase)&&row.red.length>=1&&row.red.length<=2&&row.blue.length===0 : program==='vexu'?row.red.length===1&&row.blue.length===1:row.red.length===2&&row.blue.length===2)
  && new Set([...row.red,...row.blue]).size === row.red.length+row.blue.length && [...row.red,...row.blue].every(n => /^[A-Z0-9-]+$/.test(n)));
}

export function planVexRosterUpdates(existing, roster){
 const known=new Map(existing.map(t=>[t.number,t]));
 return roster.filter(t=>!known.has(t.number)||(t.name&&t.name!==known.get(t.number).name)||(t.organization&&t.organization!==known.get(t.number).organization))
  .map(t=>({number:t.number,name:t.name||known.get(t.number)?.name||'',...(t.organization?{organization:t.organization}:{})}));
}

// Public league feeds can retain matches from a completed session. Do not assign
// those matches/results to the current session merely because its schedule is empty.
export function excludeHistoricalLeagueMatches(rows,history){
 const sameMatch=(a,b)=>a.phase===b.phase&&Number(a.num)===Number(b.num)&&sameTeams(a.red,b.red)&&sameTeams(a.blue,b.blue);
 return rows.filter(row=>!history.some(prior=>sameMatch(row,prior)));
}

// A field change applies only to an unambiguous match with the same teams.
export function planMatchFieldUpdates(matches, rows) {
 const existing = new Map();
 for (const match of matches) {
  const key = `${match.phase}:${match.num}`;
  existing.set(key, existing.has(key) ? null : match);
 }
 const counts = new Map();
 for (const row of rows) {
  const key = `${row.phase}:${row.num}`;
  counts.set(key, (counts.get(key) || 0) + 1);
 }
 return rows.flatMap(row => {
  const key = `${row.phase}:${row.num}`;
  const match = existing.get(key);
  const field = typeof row.field === 'string' ? row.field.trim() : '';
  if (!field || counts.get(key) !== 1 || !match || field === match.field ||
      !sameTeams(match.red, row.red) || !sameTeams(match.blue, row.blue)) return [];
  return [{ ...row, field, existing: match }];
 });
}

// Changed pairings at an existing match number indicate a regenerated schedule.
// New matches, team ordering, scores and field labels alone do not.
export function changedSchedulePairings(matches, rows) {
 const counts=new Map();for(const row of rows){const key=`${row.phase}:${Number(row.num)}`;counts.set(key,(counts.get(key)||0)+1);}
 return rows.filter(row=>{
  const key=`${row.phase}:${Number(row.num)}`;
  const prior=Object.values(matches).filter(m=>m.phase===row.phase&&Number(m.num)===Number(row.num));
  return counts.get(key)===1&&prior.length===1&&Array.isArray(row.red)&&Array.isArray(row.blue)&&
   (!sameTeams(prior[0].red,row.red)||!sameTeams(prior[0].blue,row.blue));
 });
}
