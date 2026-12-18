import { changedSchedulePairings, planMatchFieldUpdates, planScoreUpdates } from './vexScoreSync.js';

// All writes use the app's authenticated API and selected league session.
export async function applyTmSnapshot(snapshot, { api, eventId, by, includeSchedule, includeSkills=true, checkInOnly=false, hashes, current, onScheduleRegenerated }) {
  const changed = (kind, rows) => rows.length && hashes[kind] !== JSON.stringify(rows);
  const remember = (kind, rows) => { hashes[kind] = JSON.stringify(rows); };
  let added = 0, scored = 0, skipped = 0, regenerated = 0, removed = 0;
  if (!current()) return;
  if (!checkInOnly && changed('teams', snapshot.teams)) {
    const existing = await api.listTeams(eventId);
    if (!current()) return;
    await api.bulkUpsertTeams(eventId, snapshot.teams.map(row => ({ ...row, name: row.name || existing.find(t => t.number === row.number)?.name || '' })));
    remember('teams', snapshot.teams);
  }
  if (!current()) return;
  // Skills are event-wide, so their teams may be outside the chosen division.
  if (changed('checkIns', snapshot.checkIns || [])) {
    await api.upsertEventSetting(eventId, 'tm_check_in', { rows: snapshot.checkIns, importedAt: Date.now(), source: 'TM API' }, by);
    if (!current()) return;
    remember('checkIns', snapshot.checkIns);
  }
  if (checkInOnly) return 'TM check-in status checked.';
  if(snapshot.rankingDiagnostics&&hashes.rankingDiagnostics!==JSON.stringify(snapshot.rankingDiagnostics)){await api.upsertEventSetting(eventId,'tm_ranking_sync',{...snapshot.rankingDiagnostics,importedAt:Date.now(),source:'TM API'},by);hashes.rankingDiagnostics=JSON.stringify(snapshot.rankingDiagnostics);}
  const times=snapshot.matches.filter(m=>m.scheduledAt).map(m=>({phase:m.phase,num:m.num,red:m.red,blue:m.blue,scheduledAt:m.scheduledAt}));
  if(hashes.matchTimes!==JSON.stringify(times)){await api.upsertEventSetting(eventId,'tm_match_times',{rows:times,importedAt:Date.now()},by);remember('matchTimes',times);}
  const known = new Set((await api.listTeams(eventId)).map(t => t.number));
  const missing = [...new Set([...snapshot.rankings, ...snapshot.skills].map(r => r.number))].filter(n => !known.has(n));
  if (!current()) return;
  if (missing.length) await api.bulkUpsertTeams(eventId, missing.map(number => ({ number, name: '' })));
  if (!current()) return;
  let existingMatches = await api.listMatches(eventId, { strict: true });
  if (!current()) return;
  const scheduleRows=snapshot.matches.map(({phase,num,red,blue,field})=>({phase,num,red,blue,...(field?{field}:{})}));
  const scheduleFingerprint=JSON.stringify({matches:scheduleRows,complete:snapshot.scheduleComplete===true});
  if (includeSchedule && snapshot.matches.length && hashes.schedule!==scheduleFingerprint) {
    if(snapshot.scheduleComplete===true && api.reconcileTmSchedule) {
      let result;
      try { result=await api.reconcileTmSchedule(eventId,existingMatches,scheduleRows); }
      catch(error) {
        if(error.code!=='40001')throw error;
        if(!current())return;
        existingMatches=await api.listMatches(eventId,{strict:true});
        if(!current())return;
        result=await api.reconcileTmSchedule(eventId,existingMatches,scheduleRows);
      }
      added=result.added;regenerated=result.updated;removed=result.removed;
      if(current() && (removed>0 || (regenerated>0 && changedSchedulePairings(existingMatches,scheduleRows).length))) onScheduleRegenerated?.();
    } else {
      // Incomplete/ambiguous reads may add valid rows, but never replace or prune.
      for (const row of snapshot.matches) {
        if (!current()) return;
        if (existingMatches.some(m => m.phase === row.phase && m.num === row.num)) continue;
        if (await api.insertTmMatch(eventId, { phase: row.phase, num: row.num, red: row.red, blue: row.blue, ...(row.field ? { field: row.field } : {}) })) added++;
      }
    }
    hashes.schedule=scheduleFingerprint;
    if (!current()) return;
    existingMatches = await api.listMatches(eventId, { strict: true });
  }
  if (!current()) return;
  for (const row of planMatchFieldUpdates(existingMatches, snapshot.matches)) {
    if (!current()) return;
    await api.updateSyncedMatchField(eventId, row);
  }
  if (!current()) return;
  const plan = planScoreUpdates(existingMatches, snapshot.scores);
  skipped = plan.skipped;
  for (const row of plan.updates) {
    if (!current()) return;
    const updated = await api.updateExistingVexScore(eventId, row);
    scored += updated; skipped += 1 - updated;
  }
  if (!current()) return;
  if (changed('rankings', snapshot.rankings)) {
    await api.bulkUpsertRankings(eventId, snapshot.rankings);
    if (!current()) return;
    await api.upsertEventSetting(eventId, 'qualification_records', {
      records: Object.fromEntries(snapshot.rankings.map(r => [r.number, { w: r.w, l: r.l, t: r.t, wp: r.wp, ap: r.ap, sp: r.sp, avgPoints:r.avgPoints, played:r.played }])), importedAt: Date.now(), source: snapshot.rankingSource || 'TM API',
    }, by);
    remember('rankings', snapshot.rankings);
  }
  if (!current()) return;
  if (includeSkills && changed('skills', snapshot.skills)) {
    await api.upsertEventSetting(eventId, 'skills_rankings', { rows: snapshot.skills, importedAt: Date.now(), source: 'TM API' }, by);
    remember('skills', snapshot.skills);
  }
  return `${added} matches added · ${scored} scores updated${regenerated||removed?` / ${regenerated} schedule matches updated / ${removed} obsolete TM matches removed`:""} · ${snapshot.rankings.length} of ${snapshot.rankingDiagnostics?.received??snapshot.rankings.length} qualification rankings imported · ${skipped} unmatched scores skipped.${snapshot.rankingDiagnostics?.received===0?" TM returned no qualification rankings; existing rankings kept.":snapshot.rankingSource==='TM local standings'?" Rankings copied from TM local standings.":""}`;
}
